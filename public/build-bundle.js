// This script combines all JS files into one bundle
const fs = require('fs');
const path = require('path');

const files = [
    'audio-engine.js',
    'intervals-data.js', 
    'staff-visualizer.js',
    'app.js'
];

let bundle = '// Combined bundle for mobile compatibility\n';
bundle += '// Generated on ' + new Date().toISOString() + '\n\n';

// Add initialization wrapper
bundle += '(function() {\n';
bundle += '  "use strict";\n\n';

files.forEach(file => {
    console.log('Adding', file);
    const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
    bundle += `  // ========== ${file} ==========\n`;
    bundle += content.split('\n').map(line => '  ' + line).join('\n');
    bundle += '\n\n';
});

bundle += '})();\n';

fs.writeFileSync(path.join(__dirname, 'bundle.js'), bundle);
console.log('Bundle created: bundle.js');