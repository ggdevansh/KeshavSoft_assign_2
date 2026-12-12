const form = document.querySelector('form')
const queue = document.querySelector('section')
const message = document.querySelector('p')

async function refresh(data) {
  try {
    const options = data ? { method: 'POST', body: JSON.stringify(data) } : {}
    const response = await fetch('/appointments', options)
    const list = await response.json()
    if (!response.ok) {
      message.textContent = list
      return
    }
    message.textContent = ''
    if (data?.action === 'register') {
      form.reset()
      message.textContent = 'Registered appointment #' + list.at(-1).id
    }
    queue.textContent = list.length ? '' : 'No appointments yet.'
    const busy = list.some(p => p.status === 'Called')
    for (const patient of list) {
      const row = document.createElement('div')
      row.innerHTML = '<strong></strong><span></span><b></b><button></button>'
      const [number, details, status, button] = row.children
      number.textContent = '#' + patient.id
      details.textContent = patient.name
      const mobile = document.createElement('small')
      mobile.textContent = patient.mobile
      details.append(mobile)
      status.textContent = patient.status
      status.className = patient.status
      const waiting = patient.status === 'Waiting'
      button.textContent = waiting ? 'Call' : 'Complete'
      button.hidden = patient.status === 'Completed'
      button.disabled = waiting && busy
      button.onclick = () => refresh({ id: patient.id, action: waiting ? 'call' : 'complete' })
      queue.append(row)
    }
  } catch {
    message.textContent = 'Unable to connect. Refresh to check the queue.'
  }
}

form.onsubmit = event => {
  event.preventDefault()
  refresh({ action: 'register', name: form.patient.value, mobile: form.mobile.value })
}

refresh()
