import makeWASocket from './Socket/index'

export { proto } from '../WAProto/index.js'
export * from './Utils/index'
export * from './Types/index'
export * from './Defaults/index'
export * from './WABinary/index'
export * from './WAM/index'
export * from './WAUSync/index'
export * from './MessageBuilder/index'
export * from './MessageBuilder/extras'
export * from './MessageBuilder/metaai'
export * from './MessageBuilder/bot-signature'

export type WASocket = ReturnType<typeof makeWASocket>
export { makeWASocket }
export default makeWASocket
