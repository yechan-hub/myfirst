import fs from 'fs';
import path from 'path';
import re

const srcFile = "/Users/yechan/01_worklog/01_mygame/src/FpsGame.jsx";
const backupFile = "/Users/yechan/01_worklog/01_mygame/src/FpsGame.jsx.clean";
const brainDir = "/Users/yechan/.gemini/antigravity/brain";

// 1. 원본 깡통 복구
if (!fs.existsSync(backupFile)) {
    const cleanCode = fs.readFileSync(srcFile, 'utf-8');
    fs.writeFileSync(backupFile, cleanCode);
    console.log("Created clean backup of raw FpsGame.jsx");
} else {
    const cleanCode = fs.readFileSync(backupFile, 'utf-8');
    fs.writeFileSync(srcFile, cleanCode);
    console.log("Restored working file to clean template state.");
}

const patches = [];

try {
    // 2. brain 디렉토리 하위의 모든 대화방 폴더 스캔
    const conversations = fs.readdirSync(brainDir);
    console.log(`Found ${conversations.length} conversation directories.`);
    
    for (const conv of conversations) {
        const logPath = path.join(brainDir, conv, ".system_generated/logs/transcript.jsonl");
        const fullLogPath = path.join(brainDir, conv, ".system_generated/logs/transcript_full.jsonl");
        
        const paths = [logPath, fullLogPath];
        for (const p of paths) {
            if (fs.existsSync(p)) {
                console.log(`Mining raw edits from: ${p}...`);
                const lines = fs.readFileSync(p, 'utf-8').split("\n");
                
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const data = JSON.parse(line);
                        const step_idx = data.step_index || 0;
                        
                        // 2.1 content 속성 스캔
                        const content = data.content || "";
                        if (typeof content === 'string') {
                            const argsMatches = content.matchAll(/"args"\s*:\s*(\{.*?\})/g);
                            for (const am of argsMatches) {
                                try {
                                    const args = JSON.parse(am[1]);
                                    if (args.TargetFile && args.TargetFile.includes("FpsGame.jsx")) {
                                        patches.append([step_idx, args]);
                                    }
                                } catch(e) {}
                            }
                        }
                        
                        // 2.2 tool_calls 직접 수집
                        const tool_calls = data.tool_calls || [];
                        for (const tc of tool_calls) {
                            if (tc.name === "replace_file_content" || tc.name === "multi_replace_file_content") {
                                let args = tc.args || {};
                                if (typeof args === 'string') {
                                    try { args = JSON.parse(args); } catch(e) {}
                                }
                                if (args.TargetFile && args.TargetFile.includes("FpsGame.jsx")) {
                                    patches.push([step_idx, args]);
                                }
                            }
                        }
                    } catch(e) {
                        // 2.3 정규식 문자열 폴백
                        const argsMatches = line.matchAll(/args\\*":\s*(\{.*?\})(?=,"toolAction"|,"toolSummary"|,"CommandLine"|,"Cwd"|,"WaitMsBeforeAsync"|\})/g);
                        for (const am of argsMatches) {
                            try {
                                const cleanArgs = am[1].replace(/\\\\\\"/g, '"').replace(/\\\\n/g, '\n').replace(/\\\\t/g, '\t').replace(/\\"/g, '"');
                                const args = JSON.parse(cleanArgs);
                                if (args.TargetFile && args.TargetFile.includes("FpsGame.jsx")) {
                                    patches.push([0, args]);
                                }
                            } catch(err) {}
                        }
                    }
                }
            }
        }
    }
} catch (e) {
    console.error("Scanning failed:", e.message);
}

// 3. 중복 패치 제거 및 정렬
const uniquePatches = [];
const seenSteps = new Set();
for (const [step, args] of patches) {
    const key = `${step}_${args.TargetContent || ""}`;
    if (!seenSteps.has(key)) {
        seenSteps.add(key);
        uniquePatches.push([step, args]);
    }
}
uniquePatches.sort((a, b) => a[0] - b[0]);
console.log(`\nMined ${uniquePatches.length} unique historical edits from ALL conversations.`);

// 4. 퍼지 매칭 적용 함수
function normalizeText(text) {
    return text.replace(/\s+/g, '').replace(/['"\\nt\r]/g, '');
}

let currentCode = fs.readFileSync(backupFile, 'utf-8');
let successCount = 0;
let skippedCount = 0;

for (const [stepNo, args] of uniquePatches) {
    let chunks = [];
    if (args.ReplacementChunks) {
        let rc = args.ReplacementChunks;
        if (typeof rc === 'string') {
            try { rc = JSON.parse(rc); } catch(e) {}
        }
        chunks = rc;
    } else {
        chunks = [{
            TargetContent: args.TargetContent || "",
            ReplacementContent: args.ReplacementContent || ""
        }];
    }
    
    if (!Array.isArray(chunks)) {
        chunks = [chunks];
    }
    
    let stepSuccess = true;
    let tempCode = currentCode;
    
    for (let chunk of chunks) {
        if (typeof chunk === 'string') {
            try { chunk = JSON.parse(chunk); } catch(e) {}
        }
        if (!chunk || typeof chunk !== 'object') {
            stepSuccess = false;
            break;
        }
        
        let target = chunk.TargetContent || "";
        let replacement = chunk.ReplacementContent || "";
        
        if (!target) continue;
        
        // 이스케이프 이중 클렌징
        if (target.startsWith('"') && target.endsWith('"')) target = target.slice(1, -1);
        if (target.startsWith("'") && target.endsWith("'")) target = target.slice(1, -1);
        target = target.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\'/g, "'");
        
        if (replacement.startswith && replacement.startsWith('"') && replacement.endsWith('"')) replacement = replacement.slice(1, -1);
        if (replacement.startswith && replacement.startsWith("'") && replacement.endsWith("'")) replacement = replacement.slice(1, -1);
        replacement = replacement.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\'/g, "'");
        
        if (tempCode.includes(target)) {
            tempCode = tempCode.replaceAll(target, replacement);
        } else {
            // Fuzzy match
            const targetNorm = normalizeText(target);
            if (!targetNorm) {
                stepSuccess = false;
                break;
            }
            
            let found = false;
            const tempLines = tempCode.split("\n");
            const targetLinesCount = target.split("\n").length;
            
            for (let startIdx = 0; startIdx <= tempLines.length - targetLinesCount; startIdx++) {
                const windowLines = tempLines.slice(startIdx, startIdx + targetLinesCount);
                const windowText = windowLines.join("\n");
                const windowNorm = normalizeText(windowText);
                
                if (windowNorm.includes(targetNorm) || targetNorm.includes(windowNorm)) {
                    tempLines.splice(startIdx, targetLinesCount, replacement);
                    tempCode = tempLines.join("\n");
                    found = true;
                    break;
                }
            }
            
            if (!found) {
                stepSuccess = false;
                break;
            }
        }
    }
    
    if (stepSuccess) {
        currentCode = tempCode;
        successCount++;
        console.log(`  [OK] Applied patch step ${stepNo} (fuzzy).`);
    } else {
        skippedCount++;
    }
}

console.log(`\nReconstruction Completed! Applied: ${successCount} | Skipped/Mismatch: ${skippedCount}`);
fs.writeFileSync(srcFile, currentCode);
console.log(`Code reconstructed and saved to ${srcFile}!`);
