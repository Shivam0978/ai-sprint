import { useState, useCallback, useEffect } from 'react';

const MAX_HISTORY_RECORDS = 25;
const MAX_TEXT_LENGTH_STORED = 12000;

/**
 * Check if browser localStorage is accessible and writable.
 */
function isLocalStorageAvailable() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__careermatch_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate and sanitize a single stored analysis history entry.
 * Guards against missing or malformed fields from older/corrupted records.
 */
export function sanitizeHistoryRecord(record) {
  if (!record || typeof record !== 'object') return null;
  if (typeof record.id !== 'string' || !record.id.trim()) return null;

  const score = record.scoreSummary && typeof record.scoreSummary === 'object'
    ? {
        matchPercentage: Number.isFinite(Number(record.scoreSummary.matchPercentage))
          ? Math.max(0, Math.min(100, Number(record.scoreSummary.matchPercentage)))
          : 0,
        rawPercentage: Number(record.scoreSummary.rawPercentage) || 0,
        matchedWeight: Number(record.scoreSummary.matchedWeight) || 0,
        totalWeight: Number(record.scoreSummary.totalWeight) || 0,
        matchedCount: Number(record.scoreSummary.matchedCount) || 0,
        missingCount: Number(record.scoreSummary.missingCount) || 0,
        totalRequiredCount: Number(record.scoreSummary.totalRequiredCount) || 0,
        additionalCount: Number(record.scoreSummary.additionalCount) || 0,
        categoryLabel: String(record.scoreSummary.categoryLabel || 'Analyzed'),
        categoryTier: String(record.scoreSummary.categoryTier || 'partial'),
        explanation: String(record.scoreSummary.explanation || ''),
        disclaimer: String(record.scoreSummary.disclaimer || ''),
        categoryBreakdown: Array.isArray(record.scoreSummary.categoryBreakdown)
          ? record.scoreSummary.categoryBreakdown
          : [],
      }
    : null;

  if (!score) return null;

  return {
    id: record.id,
    createdAt: record.createdAt || new Date().toISOString(),
    jobTitle: typeof record.jobTitle === 'string' && record.jobTitle.trim() ? record.jobTitle.trim() : 'Untitled Role',
    companyName: typeof record.companyName === 'string' ? record.companyName.trim() : '',
    resumeText: typeof record.resumeText === 'string' ? record.resumeText.slice(0, MAX_TEXT_LENGTH_STORED) : '',
    jobDescription: typeof record.jobDescription === 'string' ? record.jobDescription.slice(0, MAX_TEXT_LENGTH_STORED) : '',
    scoreSummary: score,
    matchedSkills: Array.isArray(record.matchedSkills) ? record.matchedSkills : [],
    missingSkills: Array.isArray(record.missingSkills) ? record.missingSkills : [],
    rankedMissingSkills: Array.isArray(record.rankedMissingSkills)
      ? record.rankedMissingSkills
      : Array.isArray(record.missingSkills)
        ? record.missingSkills
        : [],
    additionalSkills: Array.isArray(record.additionalSkills) ? record.additionalSkills : [],
    normalizedJobSkills: Array.isArray(record.normalizedJobSkills) ? record.normalizedJobSkills : [],
    normalizedResumeSkills: Array.isArray(record.normalizedResumeSkills) ? record.normalizedResumeSkills : [],
    recommendations: Array.isArray(record.recommendations) ? record.recommendations : [],
  };
}

/**
 * Reusable LocalStorage hook with safe JSON parsing, quota-exceeded fallback,
 * and malformed data recovery.
 */
export function useLocalStorage(key, initialValue) {
  const [storageWarning, setStorageWarning] = useState(null);

  const readValue = useCallback(() => {
    if (!isLocalStorageAvailable()) {
      return initialValue;
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      const parsed = JSON.parse(raw);
      return parsed ?? initialValue;
    } catch {
      // Recover gracefully from malformed JSON in localStorage
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState(readValue);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === key) {
        setStoredValue(readValue());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, readValue]);

  const setValue = useCallback(
    (valueOrUpdater) => {
      setStorageWarning(null);
      setStoredValue((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater;

        if (!isLocalStorageAvailable()) {
          setStorageWarning('Browser LocalStorage is unavailable. History will only persist for this session.');
          return nextValue;
        }

        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch (err) {
          // Handle QuotaExceededError by trimming older records if array
          if (Array.isArray(nextValue) && nextValue.length > 1) {
            let trimmed = [...nextValue];
            while (trimmed.length > 1) {
              trimmed.pop();
              try {
                window.localStorage.setItem(key, JSON.stringify(trimmed));
                setStorageWarning('Browser storage limit reached. Older history items were trimmed automatically.');
                return trimmed;
              } catch {
                // Keep trimming until it fits
              }
            }
          }
          setStorageWarning(
            err?.name === 'QuotaExceededError'
              ? 'Browser LocalStorage quota exceeded. Could not save additional history.'
              : 'Failed to persist data to LocalStorage.'
          );
        }

        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue, storageWarning];
}

/**
 * Specialized hook for CareerMatch analysis history stored in LocalStorage.
 */
export function useAnalysisHistory() {
  const [rawHistory, setRawHistory, storageWarning] = useLocalStorage('careermatch_history_v1', []);

  // Sanitize on read so malformed records never crash the UI
  const history = Array.isArray(rawHistory)
    ? rawHistory.map(sanitizeHistoryRecord).filter(Boolean)
    : [];

  const saveAnalysis = useCallback(
    (analysisResult) => {
      const sanitized = sanitizeHistoryRecord({
        ...analysisResult,
        id: analysisResult.id || `cm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: analysisResult.createdAt || new Date().toISOString(),
      });
      if (!sanitized) return null;

      setRawHistory((prev) => {
        const cleanPrev = Array.isArray(prev)
          ? prev.map(sanitizeHistoryRecord).filter(Boolean)
          : [];
        const withoutDup = cleanPrev.filter((item) => item.id !== sanitized.id);
        return [sanitized, ...withoutDup].slice(0, MAX_HISTORY_RECORDS);
      });

      return sanitized;
    },
    [setRawHistory]
  );

  const deleteAnalysis = useCallback(
    (id) => {
      setRawHistory((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.filter((item) => item && item.id !== id);
      });
    },
    [setRawHistory]
  );

  const clearHistory = useCallback(() => {
    setRawHistory([]);
  }, [setRawHistory]);

  return {
    history,
    saveAnalysis,
    deleteAnalysis,
    clearHistory,
    storageWarning,
  };
}
