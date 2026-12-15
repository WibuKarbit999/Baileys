import { captureRejectionSymbol, EventEmitter } from 'events';
import { URL } from 'url';
export class AbstractSocketClient extends EventEmitter {
    url;
    config;
    /**
     * Called when an async listener on this client rejects. Stanza listeners are async,
     * and without this a rejection is unhandled, which ends the process on default Node.
     */
    onListenerError;
    constructor(url, config) {
        super({ captureRejections: true });
        this.url = url;
        this.config = config;
        this.setMaxListeners(0);
    }
    [captureRejectionSymbol](err, event) {
        if (this.onListenerError) {
            this.onListenerError(err, event);
        }
        else {
            this.emit('error', err);
        }
    }
}
