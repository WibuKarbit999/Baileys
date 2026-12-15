import { proto as packageProto } from '../../../WAProto/index.js'
import { proto as legacyProto } from '../../../WAProto/index.js'
import { proto } from '../../index'

describe('Baileys protobuf exports', () => {
	it('exposes the same local proto namespace through every entry point', () => {
		expect(proto).toBe(packageProto)
		expect(legacyProto).toBe(packageProto)
		expect(typeof proto.Message.encode).toBe('function')
	})
})
