const fs = require('fs');

const bundlePath = "/Users/yechan/01_worklog/01_mygame/src/bundle.js";
const outputPath = "/Users/yechan/01_worklog/01_mygame/src/bundle_readable.js";

if (fs.existsSync(bundlePath)) {
    console.log("Decoding bundle.js...");
    let content = fs.readFileSync(bundlePath, 'utf-8');
    
    // 유니코드 이스케이프 문자(\uXXXX) 치환
    content = content.replace(/\\u([0-9a-fA-F]{4})/g, (match, grp) => {
        return String.fromCharCode(parseInt(grp, 16));
    });
    
    fs.writeFileSync(outputPath, content);
    console.log(`Decoded bundle saved to ${outputPath}!`);
} else {
    console.log("bundle.js not found!");
}
