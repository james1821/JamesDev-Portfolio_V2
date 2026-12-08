import { useFirebase } from '../lib/firebase'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_RESUME_BYTES = 10 * 1024 * 1024

function slugify(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
}

interface UploadSignature {
  cloudName: string
  apiKey: string
  timestamp: number
  folder: string
  publicId: string
  signature: string
}

type ResourceType = 'image' | 'raw'

export function useUpload() {
  const progress = ref(0)
  const uploading = ref(false)
  const error = ref('')

  /**
   * Asks our server for a Cloudinary signature. The id token proves the caller
   * is the admin; the endpoint verifies it before signing.
   */
  async function signatureFor(folder: string, name: string): Promise<UploadSignature> {
    const { auth } = useFirebase()
    const idToken = await auth.currentUser?.getIdToken()
    if (!idToken) throw new Error('Sign in again before uploading.')

    return await $fetch<UploadSignature>('/api/upload/sign', {
      method: 'POST',
      body: { folder, name },
      headers: { Authorization: `Bearer ${idToken}` },
    })
  }

  /**
   * Posts the file straight to Cloudinary. XHR is used rather than fetch only
   * because fetch still cannot report upload progress.
   */
  function postToCloudinary(
    file: File,
    sig: UploadSignature,
    resourceType: ResourceType,
  ): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    form.append('api_key', sig.apiKey)
    form.append('timestamp', String(sig.timestamp))
    form.append('folder', sig.folder)
    form.append('public_id', sig.publicId)
    form.append('signature', sig.signature)

    const endpoint = `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`

    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest()
      request.open('POST', endpoint)

      request.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          progress.value = Math.round((event.loaded / event.total) * 100)
        }
      }

      request.onload = () => {
        try {
          const body = JSON.parse(request.responseText)
          if (request.status >= 200 && request.status < 300 && body.secure_url) {
            resolve(body.secure_url as string)
          } else {
            reject(new Error(body?.error?.message ?? 'Cloudinary rejected the upload.'))
          }
        } catch {
          reject(new Error('Could not read the upload response.'))
        }
      }

      request.onerror = () => reject(new Error('The upload was interrupted.'))
      request.send(form)
    })
  }

  async function put(file: File, resourceType: ResourceType, folder: string): Promise<string> {
    uploading.value = true
    progress.value = 0

    try {
      const sig = await signatureFor(folder, file.name)
      return await postToCloudinary(file, sig, resourceType)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Upload failed.'
      throw err
    } finally {
      uploading.value = false
    }
  }

  async function uploadImage(file: File): Promise<string> {
    error.value = ''
    if (!IMAGE_TYPES.includes(file.type)) {
      error.value = 'Use a JPG, PNG, WebP or GIF file.'
      throw new Error(error.value)
    }
    if (file.size > MAX_IMAGE_BYTES) {
      error.value = 'Images must be under 5 MB.'
      throw new Error(error.value)
    }
    return put(file, 'image', 'portfolio/images')
  }

  async function uploadResume(file: File): Promise<string> {
    error.value = ''
    if (file.type !== 'application/pdf') {
      error.value = 'The resume must be a PDF.'
      throw new Error(error.value)
    }
    if (file.size > MAX_RESUME_BYTES) {
      error.value = 'The resume must be under 10 MB.'
      throw new Error(error.value)
    }
    // Cloudinary serves PDFs from the `raw` endpoint, not `image`.
    return put(file, 'raw', 'portfolio/resume')
  }

  return { progress, uploading, error, uploadImage, uploadResume }
}
