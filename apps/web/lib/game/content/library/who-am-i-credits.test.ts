import { expect, it } from 'vitest'
import { whoAmICharacters } from './who-am-i'
import { commonsFile, PHOTO_CREDITS } from './who-am-i-credits'

it('toda foto da Wikimedia tem autor e licença', () => {
  const missing = whoAmICharacters.filter(({ image }) => image.includes('wikimedia.org') && !PHOTO_CREDITS[commonsFile(image) ?? '']?.[1])
  expect(missing.map((c) => c.name)).toEqual([])
})
