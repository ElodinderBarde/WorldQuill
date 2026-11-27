function renderValue(field, data) {
    if (field.render) return field.render(data);
    return data?.[field.key] ?? '-';
}

/**
 * Label/value list of one entity, driven by a field configuration.
 *
 * field: { key, label, render?: (data) => node, visible?: (data) => boolean }
 */
export default function DetailPanel({
    data,
    title,
    fields = [],
    emptyText = 'Kein Eintrag gewählt',
    className = 'board-detail',
    children,
}) {
    if (!data) return <div className={className}>{emptyText}</div>;

    return (
        <div className={className}>
            {title && <h1>{title}</h1>}

            {fields
                .filter((field) => field.visible?.(data) ?? true)
                .map((field) => (
                    <p key={field.key}>
                        <strong>{field.label}:</strong> {renderValue(field, data)}
                    </p>
                ))}

            {children}
        </div>
    );
}
