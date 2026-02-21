#!/usr/bin/env node
import os from 'node:os'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
import QRCode from 'qrcode'

const port = process.env.PORT || 5175
const outFile = resolve(process.cwd(), process.argv[2] || 'qr.png')

function getLocalIp() {
  try {
    const nets = os.networkInterfaces()
    for (const addrs of Object.values(nets)) {
      for (const net of addrs) {
        if (!net.internal && net.family === 'IPv4') return net.address
      }
    }
  } catch {}
  return 'localhost'
}

const ip = process.env.QR_IP || getLocalIp()
const url = `http://${ip}:${port}`

const buffer = await QRCode.toBuffer(url, { type: 'png', width: 256 })
writeFileSync(outFile, buffer)
console.log(`QR code saved to ${outFile} (${url})`)
