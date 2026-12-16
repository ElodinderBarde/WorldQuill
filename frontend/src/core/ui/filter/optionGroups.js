/** Consecutive options with the same group in one group { group, items } (the caller orders the options by group). */
export function optionGroups(options) {
    return options.reduce((groups, option) => {
        const last = groups[groups.length - 1];
        if (last && last.group === option.group) last.items.push(option);
        else groups.push({ group: option.group ?? '', items: [option] });
        return groups;
    }, []);
}
