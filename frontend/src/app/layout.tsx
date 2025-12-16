import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '부동산 디지털 디스플레이 시스템',
  description: '부동산 정보를 실시간으로 표시하는 디지털 디스플레이 시스템',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
