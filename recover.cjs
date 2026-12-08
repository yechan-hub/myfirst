const fs = require('fs');
const path = require('path');

const srcFile = "/Users/yechan/01_worklog/01_mygame/src/FpsGame.jsx";
const cleanFile = "/Users/yechan/01_worklog/01_mygame/src/FpsGame.jsx.clean";
const todayConvDir = "/Users/yechan/.gemini/antigravity/brain/363b418b-eb19-44d8-bfee-af44c5834044";
const scratchDir = path.join(todayConvDir, "scratch");

const codeLines = {};

function cleanNestedJSON(text) {
    if (typeof text !== 'string') return "";
    let s = text;
    s = s.replace(/\\\\\\"/g, '"')
         .replace(/\\\\n/g, '\n')
         .replace(/\\\\t/g, '\t')
         .replace(/\\"/g, '"')
         .replace(/\\n/g, '\n')
         .replace(/\\t/g, '\t')
         .replace(/\\r\\n/g, '\n')
         .replace(/\\\\/g, '\\');
    return s;
}

function processText(text) {
    if (typeof text !== 'string') return;
    const decompressed = cleanNestedJSON(text);
    const rawLines = decompressed.split("\n");
    
    for (const rl of rawLines) {
        const trimmedRl = rl.trim();
        const colonIdx = trimmedRl.indexOf(':');
        if (colonIdx !== -1) {
            const left = trimmedRl.slice(0, colonIdx).trim();
            const right = rl.slice(rl.indexOf(':') + 1);
            
            if (/^\d+$/.test(left)) {
                const lNum = parseInt(left);
                if (lNum > 0 && lNum < 4200) {
                    if (right.trim().length > 0 && !right.includes("CHECKPOINT") && !right.includes("User Requests")) {
                        if (!codeLines[lNum] || right.length > codeLines[lNum].length) {
                            codeLines[lNum] = right;
                        }
                    }
                }
            }
        }
    }
}

try {
    // 1. scratch 폴더 백업 스캔
    if (fs.existsSync(scratchDir)) {
        const scratchFiles = fs.readdirSync(scratchDir).filter(f => f.endsWith(".txt"));
        for (const file of scratchFiles) {
            const content = fs.readFileSync(path.join(scratchDir, file), 'utf-8');
            processText(content);
        }
    }

    // 2. logs 파일 스캔
    const logs = [
        path.join(todayConvDir, ".system_generated/logs/transcript.jsonl"),
        path.join(todayConvDir, ".system_generated/logs/transcript_full.jsonl")
    ];

    for (const logPath of logs) {
        if (fs.existsSync(logPath)) {
            const logContent = fs.readFileSync(logPath, 'utf-8');
            const lines = logContent.split("\n");
            
            for (const line of lines) {
                if (!line.trim()) continue;
                try {
                    const data = JSON.parse(line);
                    if (data.content) processText(data.content);
                    if (data.LineContent) processText(data.LineContent);
                    if (data.tool_calls && Array.isArray(data.tool_calls)) {
                        for (const tc of data.tool_calls) {
                            if (tc.args) {
                                if (tc.args.CodeContent) processText(tc.args.CodeContent);
                                if (tc.args.ReplacementContent) processText(tc.args.ReplacementContent);
                            }
                        }
                    }
                } catch(e) {
                    processText(line);
                }
            }
        }
    }
} catch(e) {
    console.error(e);
}

const cleanLines = fs.existsSync(cleanFile) ? fs.readFileSync(cleanFile, 'utf-8').split("\n") : [];
const validLineNumbers = Object.keys(codeLines).map(Number).sort((a,b)=>a-b);
const totalLines = validLineNumbers.length;
console.log(`Reassembled unique lines: ${totalLines}`);

if (totalLines > 2000) {
    const maxLine = validLineNumbers[validLineNumbers.length - 1];
    console.log(`Max line index: ${maxLine}`);
    
    const fullCodeLines = [];
    let backfillCount = 0;
    
    for (let i = 1; i <= maxLine; i++) {
        if (codeLines[i] !== undefined) {
            fullCodeLines.push(codeLines[i]);
        } else {
            // 빈 줄인 경우, clean 원본의 i-1 인덱스(0-indexed) 라인을 대조하여 땜빵 복원!
            const cleanIdx = i - 1;
            if (cleanIdx < cleanLines.length) {
                fullCodeLines.push(cleanLines[cleanIdx]);
                backfillCount++;
            } else {
                fullCodeLines.push("");
            }
        }
    }
    
    const fullCode = fullCodeLines.join("\n");
    fs.writeFileSync(srcFile, fullCode);
    console.log(`\n🎉🎉🎉 SMART BACKFILL RESTORE SUCCESS!!! 🎉🎉🎉`);
    console.log(`Recovered: ${fullCode.length} bytes, total ${maxLine} lines.`);
    console.log(`Total Smart Backfilled lines: ${backfillCount}`);
} else {
    console.error("Failed to harvest enough lines.");
}
