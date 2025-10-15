const fs = require('fs');
const path = require('path');

// Create upload directories if they don't exist
const uploadDirs = [
  path.join(__dirname, '..', 'uploads', 'resumes'),
  path.join(__dirname, '..', 'uploads', 'avatars'),
  path.join(__dirname, '..', 'uploads', 'logos'),
];

uploadDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✓ Created directory: ${dir}`);
  } else {
    console.log(`✓ Directory already exists: ${dir}`);
  }
});

console.log('\n✅ All upload directories are ready!');
