/* eslint-disable @typescript-eslint/no-explicit-any */
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

dotenv.config();

// Only initialize S3 client if not in development
const s3 = process.env.ENVIRONMENT !== 'development'
    ? new S3Client({ region: process.env.AWS_REGION })
    : null;

export const upload = async (file: any, folder: string, customName: string = crypto.randomUUID()) => {
    let buffer: Buffer, filename: string, mimetype: string;

    // Handle different file types
    if (file instanceof Buffer) {
        buffer = file;
        filename = customName;
        mimetype = 'application/octet-stream';
    } else if (file instanceof Uint8Array) {
        // Handle Uint8Array (e.g., from pdf-lib's pdfDoc.save())
        buffer = Buffer.from(file);
        filename = customName;
        mimetype = 'application/octet-stream';
    } else if (file instanceof ArrayBuffer) {
        // Handle ArrayBuffer
        buffer = Buffer.from(file);
        filename = customName;
        mimetype = 'application/octet-stream';
    } else if (file instanceof Blob && typeof file.arrayBuffer === 'function') {
        buffer = Buffer.from(await file.arrayBuffer());
        filename = (file as any).name ?? customName;
        mimetype = (file as any).type ?? 'application/octet-stream';
    } else if (file && typeof file === 'object' && 'buffer' in file) {
        buffer = (file as any).buffer;
        filename = (file as any).originalname ?? customName;
        mimetype = (file as any).mimetype ?? 'application/octet-stream';
    } else {
        throw new Error('Unsupported file type for upload');
    }

    // In development, save locally instead of uploading to S3
    if (process.env.ENVIRONMENT === 'development') {
        const uploadsDir = path.join(process.cwd(), 'static', 'uploads', folder);

        // Create directory if it doesn't exist
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const filePath = path.join(uploadsDir, filename);
        fs.writeFileSync(filePath, buffer);

        // Return local URL
        const fileUrl = `/uploads/${folder}/${filename}`;
        return fileUrl;
    }

    // Production: upload to S3
    const uploadParams = {
        Bucket: process.env.S3_BUCKET,
        Key: `${folder}/${filename}`,
        Body: buffer,
        ContentType: mimetype
    }

    await s3!.send(new PutObjectCommand(uploadParams));

    // Construct the public URL for the uploaded image
    const fileUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${folder}/${filename}`;
    return fileUrl;
}