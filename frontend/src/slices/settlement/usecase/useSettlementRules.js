import { useCallback, useEffect, useState } from 'react';

import { EMPTY_OPTIONS, toRuleOptions } from '../adapter/optionsConverter.js';
import {
    checkShopName, createSettlementRule, deleteSettlementRule, generateShopName, getSettlementRuleOptions,
    getSettlementRules, planSettlement, updateSettlementRule,
} from '../framework/api/settlementGateway.js';
import { draftFromRule, toRequest } from './ruleDraft.js';

/** Rules of the settlement generator with the options of the dropdowns and the actions of the rules page. */
export function useSettlementRules() {
    const [rules, setRules] = useState([]);
    const [options, setOptions] = useState(EMPTY_OPTIONS);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(async () => {
        setLoading(true);
        try {
            const [loadedRules, loadedOptions] = await Promise.all([getSettlementRules(), getSettlementRuleOptions()]);
            setRules(loadedRules);
            setOptions(toRuleOptions(loadedOptions));
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    const replace = (saved) => setRules((current) => {
        const exists = current.some((rule) => rule.id === saved.id);
        return exists ? current.map((rule) => (rule.id === saved.id ? saved : rule)) : [...current, saved];
    });

    /** Saves a draft (new or changed) and returns the saved rule. */
    const save = useCallback(async (draft) => {
        const request = toRequest(draft);
        const saved = draft.id == null ? await createSettlementRule(request) : await updateSettlementRule(draft.id, request);
        replace(saved);
        return saved;
    }, []);

    const setActive = useCallback(async (rule, active) => {
        const saved = await updateSettlementRule(rule.id, toRequest({ ...draftFromRule(rule), active }));
        replace(saved);
    }, []);

    const remove = useCallback(async (ruleId) => {
        await deleteSettlementRule(ruleId);
        setRules((current) => current.filter((rule) => rule.id !== ruleId));
    }, []);

    return {
        rules, options, loading, error, reload, save, setActive, remove,
        plan: planSettlement, rerollName: generateShopName, checkName: checkShopName,
    };
}
