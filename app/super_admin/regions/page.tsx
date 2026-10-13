'use client'
import dynamic from 'next/dynamic'

const RegionsClient = dynamic(() => import('./RegionsClient'), { ssr: false })

export default function Page() {
  return <RegionsClient />
}
