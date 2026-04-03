/* eslint-disable @typescript-eslint/no-explicit-any */
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';

dotenv.config();
const s3 = new S3Client({ region: process.env.AWS_REGION });

export const upload = async (file: any, folder: string) => {
    let buffer: Buffer, filename: string, mimetype: string;

    // Handle different file types
    if (file instanceof Buffer) {
        buffer = file;
        filename = crypto.randomUUID(); // provide a name or pass as an argument
        mimetype = 'application/octet-stream';
    } else if (file instanceof Blob && typeof file.arrayBuffer === 'function') {
        buffer = Buffer.from(await file.arrayBuffer());
        filename = (file as any).name ?? crypto.randomUUID();
        mimetype = (file as any).type ?? 'application/octet-stream';
    } else if (file && typeof file === 'object' && 'buffer' in file) {
        buffer = (file as any).buffer;
        filename = (file as any).originalname ?? crypto.randomUUID();
        mimetype = (file as any).mimetype ?? 'application/octet-stream';
    } else {
        throw new Error('Unsupported file type for upload');
    }

    const uploadParams = {
        Bucket: process.env.S3_BUCKET,
        Key: `${folder}/${filename}`,
        Body: buffer,
        ContentType: mimetype
    }

    await s3.send(new PutObjectCommand(uploadParams));

    // Construct the public URL for the uploaded image
    const fileUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${folder}/${filename}`;
    return fileUrl;
}