/* global booth, $, fill, form, toast, sleep, current, settings: writable, applySettings, openSettings, saveForm, AI, Swap, Setup, ask, trUI */
// The event picker in the settings. Events live in events.js (main process).
const Events = (() => {
  const count = (n, kind) => trUI(n === 1 ? `{n} ${kind}` : `{n} ${kind}s`, { n })

  async function fillSettings() {
    const mics = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId !== 'default')
    fill(form.micId, [['', trUI('Default microphone')], ...mics.map((d, i) => [d.deviceId, d.label || trUI('Microphone {n}', { n: i + 1 })])])
    const { events } = await booth.listEvents()
    fill($('#eventId'), events.map(e => [e.id, e.eventName]))
    $('#eventId').value = settings.eventId
    $('#removeEvent').disabled = events.length < 2
    const e = events.find(e => e.id === settings.eventId)
    $('#eventStats').textContent = e ? `${count(e.sessions, 'session')}, ${count(e.prints, 'print')}` : ''
  }

  // Edits made to the event being left are kept, as if Save had been pressed first. The last guest's photos finish
  // saving and sharing first (a styled video message takes as long as the video), so they stay with their own event.
  async function go(action) {
    try {
      const last = Promise.allSettled([current?.saved, current?.clip])
      if (await Promise.race([last.then(() => false), sleep(300).then(() => true)])) {
        toast(trUI("Finishing the last guest's photos first…"))
        await last
      }
      await saveForm()
      settings = await action()
      await applySettings()
      await openSettings()
    } catch (e) {
      toast(trUI('Could not change event: {error}', { error: e.message }))
    }
  }

  for (const b of document.querySelectorAll('[data-choose]')) b.onclick = async () => {
    const el = form[b.dataset.choose]
    el.value = (await booth.chooseFolder()) || el.value
    el.dispatchEvent(new Event('input', { bubbles: true }))
    Swap.status()
  }
  for (const b of document.querySelectorAll('[data-clear]')) b.onclick = () => {
    const el = form[b.dataset.clear]
    el.value = ''
    el.dispatchEvent(new Event('input', { bubbles: true }))
    Swap.status()
  }
  $('#eventId').onchange = e => go(() => booth.switchEvent(e.target.value))
  // The guide sets the new event up.
  $('#newEvent').onclick = () => go(booth.newEvent).then(async () => {
    $('#settings').close()
    const more = await Setup.open()
    await applySettings()
    if (more) await openSettings()
  })
  // A copy has everything but a name of its own, so that is where the typing goes.
  $('#duplicateEvent').onclick = async () => {
    const from = settings.eventId
    await go(booth.duplicateEvent)
    if (settings.eventId === from) return // it didn't work, and go said so
    form.eventName.focus()
    form.eventName.select()
    toast(trUI('This is the copy: give it a name of its own.'))
  }
  $('#removeEvent').onclick = async () => {
    if (await ask(trUI('Remove "{name}" from the list? Its photos stay in their folder.', { name: settings.eventName }), trUI('Remove event'), true)) go(() => booth.removeEvent(settings.eventId))
  }

  // After the camera has started; during the setup guide there are no settings yet, so it waits.
  const warm = () => (settings ? AI.warm() : setTimeout(warm, 1500))
  setTimeout(warm, 1500)
  return { fillSettings }
})()
