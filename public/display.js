const sound = document.querySelector('button')
let audio
let lastCall

sound.onclick = async () => {
  audio = new AudioContext()
  await audio.resume()
  sound.textContent = 'Sound on'
  sound.disabled = true
}

async function update() {
  try {
    const response = await fetch('/current')
    if (!response.ok) throw Error()
    const patient = await response.json()
    const called = patient?.status === 'Called'
    document.querySelector('b').textContent = called ? 'Now calling' : 'Waiting room'
    document.querySelector('h1').textContent = called ? '#' + patient.id : '—'
    document.querySelector('h2').textContent = called ? patient.name : 'Waiting for the next call'
    document.querySelector('p').textContent = called ? 'Called · Please enter the consultation room' :
      patient ? '#' + patient.id + ' · Completed' : 'No calls yet'
    if (called && audio && patient.id !== lastCall) {
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      volume.gain.value = 0.12
      tone.frequency.value = 660
      tone.connect(volume).connect(audio.destination)
      tone.start()
      tone.stop(audio.currentTime + 0.35)
    }
    if (called) lastCall = patient.id
  } catch {
    document.querySelector('p').textContent = 'Connection lost. Reconnecting…'
  }
  setTimeout(update, 1000)
}

update()
