import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

const AVATAR_SIZE = 128;

@Injectable()
export class AvatarService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'avatars');

  constructor() {
    fs.mkdirSync(this.uploadDir, { recursive: true });
  }

  async processAndSave(
    userId: string,
    buffer: Buffer,
    mimetype: string,
  ): Promise<string> {
    const ext = mimetype === 'image/png' ? 'png' : 'jpg';
    const filename = `${userId}-${Date.now()}.${ext}`;
    const filepath = path.join(this.uploadDir, filename);

    const instance = sharp(buffer).resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover' });

    if (ext === 'png') {
      await instance.png().toFile(filepath);
    } else {
      await instance.jpeg({ quality: 85 }).toFile(filepath);
    }

    return `/uploads/avatars/${filename}`;
  }
}
