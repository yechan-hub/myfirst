const fs = require('fs');

const bundlePath = "/Users/yechan/01_worklog/01_mygame/src/bundle.js";
const outputPath = "/Users/yechan/01_worklog/01_mygame/src/bundle_readable.js";

if (fs.existsSync(bundlePath)) {
    console.log("Decoding bundle.js...");
    let content = fs.readFileSync(bundlePath, 'utf-8');
    
    // 1. 유니코드 이스케이프 문자(\uXXXX)를 실제 한글 텍스트로 치환!
    content = content.replace(/\\u([0-9a-fA-F]{4})/g, (match, grp) => {
        return String.fromCharCode(parseInt(grp, 16));
    });
    
    // 2. 가독성 좋게 줄바꿈 및 스페이스를 임시로 얹어줌
    // (완전한 미화는 어렵지만, 한글 텍스트 주변부 분석을 위해 보존)
    fs.writeFileSync(outputPath, content);
    console.log(`Decoded bundle saved to ${outputPath}!`);
} else {
    console.log("bundle.js not found!");
}
