import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { readData } from './node_modules/kschema-fs-api-gen-actions/bin/v7/tasks/actions/PostMethods/WithMail/template/v3/helpers/file/read.js'
import { writeData } from './node_modules/kschema-fs-api-gen-actions/bin/v7/tasks/actions/PostMethods/WithMail/template/v3/helpers/file/write.js'

const file = 'appointments.json'
const pages = ['/index.html', '/display.html', '/style.css', '/desk.js', '/display.js']
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript' }

createServer(async (req, res) => {
  const path = req.url === '/' ? '/index.html' : req.url
  function send(data, status = 200) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(data))
  }

  try {
    if (pages.includes(path)) {
      res.setHeader('Content-Type', types[path.split('.')[1]] + '; charset=utf-8')
      return res.end(readFileSync('public' + path))
    }

    if (req.method === 'GET') {
      const list = readData(file)
      if (path === '/appointments') return send(list)
      if (path === '/current') {
        const patient = list.find(p => p.status === 'Called') || list.findLast(p => p.status === 'Completed')
        if (!patient) return send(null)
        const { id, name, status } = patient
        return send({ id, name, status })
      }
    }

    if (req.method !== 'POST' || path !== '/appointments') return send('Page not found', 404)

    let body = ''
    for await (const chunk of req.setEncoding('utf8')) {
      body += chunk
      if (body.length > 2048) return send('Request too large', 413)
    }

    const { name, mobile, id, action } = JSON.parse(body)
    const list = readData(file)
    if (action === 'register') {
      if (typeof name !== 'string' || !name.trim() || name.length > 60 || typeof mobile !== 'string' || !/^\d{10}$/.test(mobile)) {
        return send('Enter a name and a 10-digit mobile number.', 400)
      }
      list.push({ id: list.length + 1, name: name.trim(), mobile, status: 'Waiting' })
    } else {
      const patient = list.find(p => p.id === id)
      if (!patient) return send('Appointment not found', 404)
      if (action === 'call' && patient.status === 'Waiting') {
        if (list.some(p => p.status === 'Called')) return send('Complete the current appointment first.', 409)
        patient.status = 'Called'
      } else if (action === 'complete' && patient.status === 'Called') {
        patient.status = 'Completed'
      } else {
        return send('Invalid status change.', 409)
      }
    }
    writeData(file, list)
    send(list)
  } catch {
    send('Check the request and appointments.json.', 500)
  }
}).listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000'))
