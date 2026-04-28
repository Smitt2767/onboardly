import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { env } from '@/lib/env/server'

function getS3Client() {
  const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION } = env
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_ENDPOINT_URL_S3 || !AWS_REGION) {
    throw new Error('Missing Tigris/S3 environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION)')
  }
  return new S3Client({
    region: AWS_REGION,
    endpoint: AWS_ENDPOINT_URL_S3,
    credentials: {
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
  })
}

export function getBlobStore(storeName: string) {
  const client = getS3Client()
  const bucket = env.BUCKET_NAME
  if (!bucket) throw new Error('Missing BUCKET_NAME environment variable')

  return {
    async set(key: string, value: ArrayBuffer | Buffer | string): Promise<void> {
      let body: Buffer
      if (typeof value === 'string') {
        body = Buffer.from(value, 'utf-8')
      } else if (value instanceof ArrayBuffer) {
        body = Buffer.from(value)
      } else {
        body = value
      }

      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: `${storeName}/${key}`,
          Body: body,
        }),
      )
    },

    async get(key: string, options?: { type: 'text' | 'arrayBuffer' }): Promise<string | ArrayBuffer | null> {
      try {
        const response = await client.send(
          new GetObjectCommand({
            Bucket: bucket,
            Key: `${storeName}/${key}`,
          }),
        )

        if (!response.Body) return null

        const bytes = await response.Body.transformToByteArray()

        if (options?.type === 'text') {
          return Buffer.from(bytes).toString('utf-8')
        }
        return bytes.buffer as ArrayBuffer
      } catch (err: unknown) {
        if ((err as { name?: string }).name === 'NoSuchKey') return null
        throw err
      }
    },

    async delete(key: string): Promise<void> {
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: `${storeName}/${key}`,
        }),
      )
    },
  }
}
