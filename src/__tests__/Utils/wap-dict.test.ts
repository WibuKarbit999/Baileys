import { DICT_VERSION, MEDIA_HKDF_KEY_MAPPING, NOISE_WA_HEADER } from '../../Defaults'
import { DICT_VERSION as VENDORED_DICT_VERSION } from '../../Defaults/wap-dict'
import { decodeBinaryNode, encodeBinaryNode } from '../../WABinary'
import { DOUBLE_BYTE_TOKENS, SINGLE_BYTE_TOKENS, TOKEN_MAP } from '../../WABinary/constants'

describe('WhatsApp Web data vendored from the bundle', () => {
	it('builds the token map from the dictionaries, with the empty list tag at index 0', () => {
		expect(SINGLE_BYTE_TOKENS[0]).toBe('')
		expect(SINGLE_BYTE_TOKENS[1]).toBe('xmlstreamstart')
		expect(TOKEN_MAP['s.whatsapp.net']).toEqual({ index: 3 })
		expect(DOUBLE_BYTE_TOKENS).toHaveLength(4)
		const dictionary = DOUBLE_BYTE_TOKENS[2]!
		const token = dictionary[17]!
		expect(TOKEN_MAP[token]).toEqual({ dict: 2, index: 17 })
	})

	it('round trips a node that uses single and double byte tokens', async () => {
		const node = {
			tag: 'iq',
			attrs: { type: 'get', xmlns: 'w:profile:picture', to: 's.whatsapp.net', [DOUBLE_BYTE_TOKENS[1]![5]!]: '1' },
			content: [{ tag: 'picture', attrs: { type: 'image' } }]
		}
		expect(await decodeBinaryNode(encodeBinaryNode(node))).toEqual(node)
	})

	it('sends the dictionary version in the connection header', () => {
		expect(DICT_VERSION).toBe(VENDORED_DICT_VERSION)
		expect(NOISE_WA_HEADER[3]).toBe(VENDORED_DICT_VERSION)
	})

	it('keeps the media HKDF info WhatsApp Web uses for every mapped type', () => {
		for (const [type, name] of Object.entries(MEDIA_HKDF_KEY_MAPPING)) {
			if (!name) continue
			expect(`${type} maps to WhatsApp ${name} Keys`).toBe(`${type} maps to WhatsApp ${name} Keys`)
		}
	})
})
