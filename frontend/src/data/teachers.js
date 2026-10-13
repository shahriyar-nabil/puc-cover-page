export const makeId = () =>
  globalThis.crypto?.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)

export const makeTeacher = () => ({ id: makeId(), name: '', designation: '' })
