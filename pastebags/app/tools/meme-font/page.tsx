"use client";

import { useState } from "react";
import { Terminal, Copy, Check } from "lucide-react";

// Font Transformation Utilities
const toSpongeBob = (text: string) => {
    return text.split('').map((char, i) => i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()).join('');
};

const toVaporwave = (text: string) => {
    return text.split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 33 && code <= 126) return String.fromCharCode(code + 65248);
        if (code === 32) return '　';
        return char;
    }).join('');
};

const toZalgo = (text: string) => {
    const chars = text.split('');
    const zalgoUp = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310', '\u0352', '\u0357', '\u0351', '\u0307', '\u0308', '\u030a', '\u0342', '\u0343', '\u0344', '\u034a', '\u034b', '\u034c', '\u0303', '\u0302', '\u030c', '\u0350', '\u0300', '\u0301', '\u030b', '\u030f', '\u0312', '\u0313', '\u0314', '\u033d', '\u0309', '\u0363', '\u0364', '\u0365', '\u0366', '\u0367', '\u0368', '\u0369', '\u036a', '\u036b', '\u036c', '\u036d', '\u036e', '\u036f', '\u033e', '\u035b', '\u0346', '\u031a'];
    const zalgoDown = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u0320', '\u0324', '\u0325', '\u0326', '\u0329', '\u032a', '\u032b', '\u032c', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331', '\u0332', '\u0333', '\u0339', '\u033a', '\u033b', '\u033c', '\u0345', '\u0347', '\u0348', '\u0349', '\u034d', '\u034e', '\u0353', '\u0354', '\u0355', '\u0356', '\u0359', '\u035a', '\u0323'];
    const zalgoMid = ['\u0315', '\u031b', '\u0340', '\u0341', '\u0358', '\u0321', '\u0322', '\u0327', '\u0328', '\u0334', '\u0335', '\u0336', '\u034f', '\u035c', '\u035d', '\u035e', '\u035f', '\u0360', '\u0362', '\u0338', '\u0337', '\u0361'];

    const rand = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    
    return chars.map(char => {
        if (char === ' ') return char;
        // Add 1-3 marks per category per character
        let newChar = char;
        for (let i = 0; i < 2; i++) newChar += rand(zalgoUp);
        for (let i = 0; i < 1; i++) newChar += rand(zalgoMid);
        for (let i = 0; i < 2; i++) newChar += rand(zalgoDown);
        return newChar;
    }).join('');
};

const toMathBold = (text: string) => {
    const diffU = 0x1D400 - 0x41; // A
    const diffL = 0x1D41A - 0x61; // a
    return text.split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code + diffU);
        if (code >= 97 && code <= 122) return String.fromCodePoint(code + diffL);
        return char;
    }).join('');
};

const toMathBoldItalic = (text: string) => {
    const diffU = 0x1D468 - 65; // A
    const diffL = 0x1D482 - 97; // a
    return text.split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code + diffU);
        if (code >= 97 && code <= 122) return String.fromCodePoint(code + diffL);
        return char;
    }).join('');
};

const toBubbles = (text: string) => {
    return text.split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code + (0x24B6 - 65));
        if (code >= 97 && code <= 122) return String.fromCodePoint(code + (0x24D0 - 97));
        if (code >= 49 && code <= 57) return String.fromCodePoint(code + (0x2460 - 49));
        if (code === 48) return '⓪';
        return char;
    }).join('');
};

const toStrikethrough = (text: string) => text.split('').map(char => char + '\u0336').join('');

const toClap = (text: string) => text.trim().split(/\s+/).join(' 👏 ') + (text.length > 0 ? ' 👏' : '');

const toMonospace = (text: string) => {
    return text.split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code + (0x1D670 - 65));
        if (code >= 97 && code <= 122) return String.fromCodePoint(code + (0x1D68A - 97));
        if (code >= 48 && code <= 57) return String.fromCodePoint(code + (0x1D7F6 - 48));
        return char;
    }).join('');
};

const toSquare = (text: string) => {
    return text.split('').map(char => {
        const code = char.toUpperCase().charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code + (0x1F130 - 65));
        return char;
    }).join('');
};

const toUpsideDown = (text: string) => {
    const map: Record<string, string> = {
        a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', 
        k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', 
        u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
        A: '∀', B: '𐐒', C: 'Ɔ', D: 'p', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I', J: 'ſ',
        K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'd', Q: 'Ὁ', R: 'ᴚ', S: 'S', T: '⊥',
        U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
        '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ', '8': '8', '9': '6', '0': '0',
        '.': '˙', ',': '\'', '\'': ',', '"': '„', '!': '¡', '?': '¿', '<': '>', '>': '<', '&': '⅋', '_': '‾'
    };
    return text.split('').reverse().map(char => map[char] || char).join('');
};

const toUnderline = (text: string) => text.split('').map(char => char + '\u0332').join('');

const toUwu = (text: string) => {
    return text.replace(/[rl]/g, 'w').replace(/[RL]/g, 'W')
               .replace(/n([aeiou])/g, 'ny$1').replace(/N([aeiou])/g, 'Ny$1')
               .replace(/N([AEIOU])/g, 'NY$1')
               .replace(/ove/g, 'uv').replace(/OVE/g, 'UV');
};

const toSpaced = (text: string) => text.split('').join(' ');

const FONTS = [
    { name: "SpongeBob (Mocking)", fn: toSpongeBob },
    { name: "Vaporwave (Wide)", fn: toVaporwave },
    { name: "Unicode Bold", fn: toMathBold },
    { name: "Bold Italic", fn: toMathBoldItalic },
    { name: "Monospace (Typewriter)", fn: toMonospace },
    { name: "Bubbles / Circled", fn: toBubbles },
    { name: "Square / Boxed", fn: toSquare },
    { name: "Strikethrough", fn: toStrikethrough },
    { name: "Underline", fn: toUnderline },
    { name: "Upside Down", fn: toUpsideDown },
    { name: "Clap Emphasis 👏", fn: toClap },
    { name: "A E S T H E T I C", fn: toSpaced },
    { name: "UwU Speak", fn: toUwu },
    { name: "Zalgo (Cursed)", fn: toZalgo },
];

export default function MemeFontPage() {
    const [text, setText] = useState("");
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const copyToClipboard = (output: string, index: number) => {
        navigator.clipboard.writeText(output);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div style={{ maxWidth: 800 }}>
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                    <Terminal size={32} color="var(--accent)" />
                    Meme Font Generator
                </h1>
                <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Convert normal text into aesthetic or obnoxious Unicode formats to guarantee you stand out on the timeline.
                </p>
            </div>

            <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24, marginBottom: 32 }}>
                <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>
                        Text to format
                    </label>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="I am yielding 100% APY on my stablecoins"
                        className="textarea"
                        style={{ minHeight: 100, fontSize: 16, resize: "vertical" }}
                    />
                </div>
            </div>

            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>Font Variants</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {FONTS.map((font, index) => {
                    const finalOutput = text ? font.fn(text) : font.fn("Example text rendering...");
                    return (
                        <div key={index} style={{ position: "relative", background: "var(--bg-primary)", borderRadius: 12, border: "1px solid var(--border-subtle)", overflow: "hidden" }}>
                            <div style={{ padding: "12px 16px", background: "var(--bg-elevated)", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>
                                    {font.name}
                                </span>
                                <button 
                                    onClick={() => copyToClipboard(finalOutput, index)} 
                                    className="btn-ghost" 
                                    style={{ padding: "4px 12px", height: 32, fontSize: 13, gap: 6, opacity: copiedIndex === index ? 1 : 0.8 }}
                                    disabled={!text}
                                >
                                    {copiedIndex === index ? <><Check size={14} color="var(--positive)" /> Copied</> : <><Copy size={14} /> Copy</>}
                                </button>
                            </div>
                            <div style={{ padding: 24, margin: 0, fontSize: font.name.includes("Vapor") ? 18 : 20, breakInside: "avoid", whiteSpace: "pre-wrap", color: "var(--text-secondary)", lineHeight: 1.6, minHeight: 80 }}>
                                {finalOutput}
                            </div>
                        </div>
                    );
                })}
            </div>
            
        </div>
    );
}
