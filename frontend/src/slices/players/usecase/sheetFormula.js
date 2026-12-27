// Free character sheet: fields { section, name, value }; a value that starts with "=" is a formula. Pure functions.
// A formula uses numbers, field names, + - * / ( ) and the functions abrunden, aufrunden, runden, min, max.
// A field name with spaces or signs is written in brackets: [Max LeP]. No eval: own small parser.

const FORMULA_START = '=';
const FUNCTIONS = {
    abrunden: { arity: 1, apply: ([value]) => Math.floor(value) },
    aufrunden: { arity: 1, apply: ([value]) => Math.ceil(value) },
    runden: { arity: 1, apply: ([value]) => Math.round(value) },
    min: { arity: null, apply: (values) => Math.min(...values) },
    max: { arity: null, apply: (values) => Math.max(...values) },
};
const TOKEN = /\s*(?:(\d+(?:[.,]\d+)?)|\[([^\]]+)\]|(\p{L}[\p{L}\p{N}_]*)|([-+*/(),]))/uy;
const RESULT_DECIMALS = 2;

export const isFormula = (value) => String(value ?? '').trim().startsWith(FORMULA_START);

/** Number of a plain value ("14", "2,5"); null for text. */
export function numberOf(value) {
    const text = String(value ?? '').trim().replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}

function tokenize(text) {
    const tokens = [];
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < text.length) {
        const start = TOKEN.lastIndex;
        const match = TOKEN.exec(text);
        if (!match) {
            if (text.slice(start).trim() === '') break;
            throw new Error(`Unbekanntes Zeichen bei „${text.slice(start).trim()}“`);
        }
        const [, number, bracketName, name, sign] = match;
        if (number) tokens.push({ type: 'number', value: Number(number.replace(',', '.')) });
        else if (bracketName) tokens.push({ type: 'name', value: bracketName.trim() });
        else if (name) tokens.push({ type: 'name', value: name });
        else tokens.push({ type: 'sign', value: sign });
    }
    return tokens;
}

/** Recursive descent: expression = term {(+|-) term}; term = factor {(*|/) factor}; factor = [-] atom. */
function parser(tokens, valueOfName) {
    let position = 0;
    const peek = () => tokens[position];
    const take = (sign) => {
        if (peek()?.type === 'sign' && peek().value === sign) { ++position; return true; }
        return false;
    };
    const expect = (sign) => { if (!take(sign)) throw new Error(`„${sign}“ fehlt`); };

    function atom() {
        const token = tokens[position++];
        if (!token) throw new Error('Formel endet zu früh');
        if (token.type === 'number') return token.value;
        if (token.type === 'sign' && token.value === '(') {
            const value = expression();
            expect(')');
            return value;
        }
        if (token.type === 'name') {
            const fn = FUNCTIONS[token.value.toLowerCase()];
            if (fn && take('(')) return call(token.value, fn);
            return valueOfName(token.value);
        }
        throw new Error(`Unerwartet: „${token.value}“`);
    }
    function call(name, fn) {
        const args = [expression()];
        while (take(',')) args.push(expression());
        expect(')');
        if (fn.arity != null && args.length !== fn.arity) throw new Error(`${name} braucht ${fn.arity} Wert`);
        return fn.apply(args);
    }
    function factor() {
        if (take('-')) return -factor();
        if (take('+')) return factor();
        return atom();
    }
    function term() {
        let value = factor();
        for (;;) {
            if (take('*')) value *= factor();
            else if (take('/')) {
                const divisor = factor();
                if (divisor === 0) throw new Error('Division durch 0');
                value /= divisor;
            } else return value;
        }
    }
    function expression() {
        let value = term();
        for (;;) {
            if (take('+')) value += term();
            else if (take('-')) value -= term();
            else return value;
        }
    }
    return () => {
        const value = expression();
        if (position < tokens.length) throw new Error(`Unerwartet: „${tokens[position].value}“`);
        return value;
    };
}

const rounded = (value) => Math.round(value * 10 ** RESULT_DECIMALS) / 10 ** RESULT_DECIMALS;

/**
 * Computes all fields. Returns a Map name (lower case) -> { value, error }: value is the number of a formula,
 * the number or the text of a plain value. Cycles and unknown names give an error at the field.
 */
export function evaluateSheet(fields) {
    const byName = new Map(fields.map((field) => [field.name.trim().toLowerCase(), field]));
    const results = new Map();
    const running = new Set();

    function resolve(key) {
        if (results.has(key)) return results.get(key);
        const field = byName.get(key);
        let result;
        if (!isFormula(field.value)) {
            result = { value: numberOf(field.value) ?? field.value, error: null };
        } else if (running.has(key)) {
            return { value: null, error: 'Kreis: die Formel braucht sich selbst' };
        } else {
            running.add(key);
            try {
                const valueOfName = (name) => {
                    const other = name.trim().toLowerCase();
                    if (!byName.has(other)) throw new Error(`Feld „${name}“ fehlt`);
                    const found = resolve(other);
                    if (found.error) throw new Error(`„${name}“: ${found.error}`);
                    if (typeof found.value !== 'number') throw new Error(`„${name}“ ist keine Zahl`);
                    return found.value;
                };
                result = { value: rounded(parser(tokenize(field.value.trim().slice(FORMULA_START.length)), valueOfName)()), error: null };
            } catch (err) {
                result = { value: null, error: err.message };
            }
            running.delete(key);
        }
        results.set(key, result);
        return result;
    }

    byName.forEach((_, key) => resolve(key));
    return results;
}

/** Fields grouped by section in their order: [{ section, fields: [{ ...field, result }] }]. */
export function sheetSections(fields) {
    const results = evaluateSheet(fields);
    const sections = [];
    fields.forEach((field) => {
        const section = field.section?.trim() ?? '';
        let group = sections.find((entry) => entry.section === section);
        if (!group) {
            group = { section, fields: [] };
            sections.push(group);
        }
        group.fields.push({ ...field, result: results.get(field.name.trim().toLowerCase()) });
    });
    return sections;
}
