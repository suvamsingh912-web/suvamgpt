import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { prisma } from "@/lib/db";
import { nanoid } from "nanoid";
import path from "path";

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const BUCKET = process.env.S3_BUCKET || "suvamgpt-uploads";

export async function uploadFile(
  file: Buffer,
  fileName: string,
  mimeType: string,
  userId: string
) {
  // Sanitize filename to prevent path traversal
  const safeName = path.basename(fileName);
  const key = `${userId}/${nanoid()}-${safeName}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: file,
      ContentType: mimeType,
    })
  );

  const url = `${process.env.S3_ENDPOINT}/${BUCKET}/${key}`;

  const fileRecord = await prisma.file.create({
    data: {
      userId,
      name: fileName,
      type: mimeType,
      size: file.length,
      url,
      key,
    },
  });

  return fileRecord;
}

export async function getPresignedUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });

  return getSignedUrl(s3, command, { expiresIn: 3600 });
}

export async function parseFileContent(
  file: File
): Promise<{ text: string; metadata?: any }> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "txt":
      return { text: buffer.toString("utf-8") };
    case "csv":
      return { text: buffer.toString("utf-8") };
    case "json":
      return { text: buffer.toString("utf-8") };
    case "md":
      return { text: buffer.toString("utf-8") };
    default:
      return { text: buffer.toString("utf-8") };
  }
}

export const SUPPORTED_FILE_TYPES = [
  "text/plain",
  "text/csv",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
