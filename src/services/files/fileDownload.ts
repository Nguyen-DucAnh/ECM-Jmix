import type { FileDto } from '../../types/file'

export const downloadFile = async (file: FileDto, token?: string) => {
  const response = await fetch(
    `http://localhost:8080/api/files/${file.id}/download`,
    {
      method: 'GET',
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
    }
  )

  if (!response.ok) {
    throw new Error('Download failed')
  }

  const blob = await response.blob()

  let filename = file.name
  const disposition = response.headers.get('content-disposition')
  if (disposition) {
    const match = disposition.match(/filename="?([^"]+)"?/)
    if (match?.[1]) {
      filename = decodeURIComponent(match[1])
    }
  }

  return { blob, filename }
}
