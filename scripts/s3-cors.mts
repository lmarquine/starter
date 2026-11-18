// Allows browsers on the app origin to PUT avatars straight to the bucket via presigned URLs.
// Run once per bucket: `set -a && . ./.env.local && set +a && pnpm tsx scripts/s3-cors.mts`
// (prod: same command with the B2 S3 credentials/endpoint and NEXT_PUBLIC_APP_URL of the site).
import { GetBucketCorsCommand, PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, NEXT_PUBLIC_APP_URL } = process.env;
if (!S3_ENDPOINT || !S3_REGION || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY || !NEXT_PUBLIC_APP_URL) {
  throw new Error("Missing S3_* or NEXT_PUBLIC_APP_URL env vars");
}

const s3 = new S3Client({
  endpoint: S3_ENDPOINT,
  region: S3_REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
});

await s3.send(
  new PutBucketCorsCommand({
    Bucket: S3_BUCKET,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedOrigins: [new URL(NEXT_PUBLIC_APP_URL).origin],
          AllowedMethods: ["PUT"],
          AllowedHeaders: ["content-type"],
          MaxAgeSeconds: 3600,
        },
      ],
    },
  }),
);
const current = await s3.send(new GetBucketCorsCommand({ Bucket: S3_BUCKET }));
process.stdout.write(`CORS on ${S3_BUCKET}: ${JSON.stringify(current.CORSRules)}\n`);
