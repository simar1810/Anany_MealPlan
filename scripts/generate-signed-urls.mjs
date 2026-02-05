import 'dotenv/config';
import { readFileSync, writeFileSync } from 'fs';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// This script runs in Node (backend) on your machine.
// It reads wellnessz_backendstage.dishes.json from the project root,
// generates signed URLs for each image.s3Key, and writes a new JSON file
// into public/wellnessz_backendstage.dishes.json that the frontend will use.

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function getDishImageUrl(s3Key) {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: s3Key,
  });
  // 7 days expiry for comfortable local review
  return await getSignedUrl(s3, command, { expiresIn: 7 * 24 * 60 * 60 });
}

async function main() {
  const inputPath = 'wellnessz_backendstage.dishes.json';
  const outputPath = 'public/wellnessz_backendstage.dishes.json';

  console.log('Reading:', inputPath);
  const raw = readFileSync(inputPath, 'utf8');
  const dishes = JSON.parse(raw);

  console.log('Total dishes:', dishes.length);

  for (let i = 0; i < dishes.length; i++) {
    const dish = dishes[i];
    if (dish.image?.s3Key) {
      try {
        dish.image.url = await getDishImageUrl(dish.image.s3Key);
      } catch (err) {
        console.error('Failed to sign URL for', dish.image.s3Key, err.message);
      }
    }

    if (i > 0 && i % 500 === 0) {
      console.log(`Processed ${i}/${dishes.length}`);
    }
  }

  console.log('Writing signed JSON to:', outputPath);
  writeFileSync(outputPath, JSON.stringify(dishes), 'utf8');
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


