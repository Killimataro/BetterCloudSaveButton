export function setup({ settings, onModsLoaded, onInterfaceAvailable }) {
  settings.section('General').add({
    type: 'switch',
    name: 'show-icon',
    label: 'Show Icon',
    hint: 'Should a cloud icon be shown?',
    default: true,
    onChange: onChangeSaveIcon
  });
  settings.section('General').add({
    type: 'switch',
    name: 'hide-text',
    label: 'Hide Save Text',
    hint: 'Should the "Force Save" text be hidden?',
    default: true,
    onChange: onChangeHideText
  });
  settings.section('General').add({
    type: 'switch',
    name: 'shorten-save-text',
    label: 'Shorten Save Text',
    hint: 'Should "Force Save" be shortened to just "Save"?',
    default: true,
    onChange: onChangeShortSaveText
  });
  settings.section('Timer').add({
    type: 'switch',
    name: 'hide-last-cloud-save-time',
    label: 'Hide Timer',
    hint: 'Should the timer and question mark be hidden?',
    default: false,
    onChange: onChangeHideLastCloudSaveTime
  });
  settings.section('Timer').add({
    type: 'switch',
    name: 'hide-cloud-save-question',
    label: 'Hide \'?\'',
    hint: 'Should the question mark be hidden?',
    default: true,
    onChange: onChangeHideCloudSaveQuestion
  });
  settings.section('Timer').add({
    type: 'switch',
    name: 'hide-zero-times',
    label: 'Hide When \'0\'',
    hint: 'Should hours, minutes, or seconds be hidden if they are zero?',
    default: true,
    onChange: updateLastSaveTimestamp
  });
  settings.section('Timer').add({
    type: 'switch',
    name: 'hide-letters',
    label: 'Hide Letters',
    hint: 'Should the "h", "m", and "s" be hidden?',
    default: false,
    onChange: updateLastSaveTimestamp
  });
  settings.section('Timer').add({
    type: 'number',
    name: 'padding',
    label: 'Padding',
    hint: 'What\'s the minimum length the hour, minute, and second numbers should be? (Adds zeros to the beginning of the number)',
    default: 2,
    onChange: updateLastSaveTimestamp
  });
  settings.section('Timer').add({
    type: 'switch',
    name: 'pad-zero',
    label: 'Pad When \'0\'',
    hint: 'Should the times that are zero also be padded?',
    default: false,
    onChange: updateLastSaveTimestamp
  });
  settings.section('Timer').add({
    type: 'text',
    name: 'seperator',
    label: 'Seperator',
    hint: 'Which characters should be used to seperate hours, minutes, and seconds?',
    default: " ",
    onChange: updateLastSaveTimestamp
  });

  onModsLoaded(ctx => {
    loadedLangJson['MISC_STRING_FORCE_SAVE'] = ctx.settings.section('General').get('shorten-save-text') ? 'Save' : 'Force Save'
  })

  onInterfaceAvailable(ctx => {
    let save_button = document.getElementById('header-cloud-save-btn-connected')
    let save_text = document.querySelector('[lang-id="MISC_STRING_FORCE_SAVE"]')
    let save_question = document.getElementById('last-cloud-save-question')
    let timer = document.getElementById('last-cloudsave-time').cloneNode()
    timer.id = 'last-cloudsave-time-clone'
    document.getElementById('header-cloud-save-time').hidden = true

    timer.classList.add('text-combat-smoke')
    save_text.classList.add('text-combat-smoke')
    save_text.classList.add('pl-1')
    save_text.classList.add('pr-1')
    save_question.classList.add('pl-1')
    save_question.classList.add('text-combat-smoke')
    save_button.classList.replace('btn-success', 'btn-dual')
    save_button.classList.remove('border-dark')
    save_button.classList.remove('border-1x')
    save_button.appendChild(timer)
    save_button.appendChild(save_question)

    createSaveIcon()

    onChangeSaveIcon(ctx.settings.section('General').get('show-icon'))
    onChangeHideText(ctx.settings.section('General').get('hide-text'))
    onChangeHideLastCloudSaveTime(ctx.settings.section('Timer').get('hide-last-cloud-save-time'))
    onChangeHideCloudSaveQuestion(ctx.settings.section('Timer').get('hide-cloud-save-question'))
    setInterval(updateLastSaveTimestamp, 1000)
  })
}


function onChangeSaveIcon(value) {
  document.getElementById('cloud-save-icon').hidden = !value
}

function onChangeHideText(value) {
  document.querySelector('[lang-id="MISC_STRING_FORCE_SAVE"]').hidden = value
}

function onChangeShortSaveText(value) {
  loadedLangJson['MISC_STRING_FORCE_SAVE'] = value ? 'Save' : 'Force Save'
  updateUIForLanguageChange()
}

function onChangeHideLastCloudSaveTime(value) {
  document.getElementById('last-cloudsave-time-clone').hidden = value
  document.getElementById('last-cloud-save-question').hidden = value || mod.getContext(import.meta).settings.section('Timer').get('hide-cloud-save-question')
}
function onChangeHideCloudSaveQuestion(value) {
  document.getElementById('last-cloud-save-question').hidden = value || mod.getContext(import.meta).settings.section('Timer').get('hide-last-cloud-save-time')
}

function createSaveIcon() {
  let icon = document.createElement('img')
  icon.id = 'cloud-save-icon'
  icon.classList.add('skill-icon-xxs')
  icon.src = 'https://cdn2-main.melvor.net/assets/media/main/cloud.png'
  document.querySelector('[lang-id="MISC_STRING_FORCE_SAVE"]').before(icon)
  return icon
}

function updateLastSaveTimestamp() {
  const settings = mod.getContext(import.meta).settings
  const old_timer = document.getElementById('last-cloudsave-time')
  const new_timer = document.getElementById('last-cloudsave-time-clone');
  if (new_timer !== null && old_timer !== null) {
    let r = ''
    let split = old_timer.textContent
    if (split == '-') {
      new_timer.textContent = '-'
      return
    }
    split = split.split(' ')

    let first = true
    for (let i = 0; i < split.length; i++) {
      const asInt = parseInt(split[i].replace(/\D/g, ''))
      if (!settings.section('Timer').get('hide-zero-times') || asInt != 0) {
        if (settings.section('Timer').get('hide-letters')) {
          split[i] = split[i].replace(/\D/g, '')
        }
        if (asInt != 0 || settings.section('Timer').get('pad-zero')) {
          let pad = settings.section('Timer').get('padding')
          split[i] = split[i].padStart(settings.section('Timer').get('hide-letters') ? pad : pad + 1, '0')
        }
        if (!first) {
          r += settings.section('Timer').get('seperator')
        }
        r += split[i]
        first = false
      }
    }
    
    new_timer.textContent = r;
  }
}
