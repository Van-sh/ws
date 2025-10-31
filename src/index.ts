import { parseMessageEvent } from "./utils/parsingUtils";

export interface OnMessage<Data = unknown> {
   event: MessageEvent;
   data: Data;
}

export type WSEvent<K extends keyof WebSocketEventMap, Data = unknown> = K extends "message"
   ? OnMessage<Data>
   : WebSocketEventMap[K];

type InputSchema<TBody = any, TResponse = any> = {
   body?: TBody;
   response?: TResponse;
};

export class WS<Schema extends InputSchema = {}> {
   ws: WebSocket;

   constructor(public url: string) {
      this.ws = new WebSocket(url);
   }

   send(data: Schema["body"] | Schema["body"][]) {
      if (Array.isArray(data)) {
         data.forEach((datum) => this.send(datum));

         return this;
      }

      this.ws.send(typeof data === "object" ? JSON.stringify(data) : data.toString());

      return this;
   }

   on<K extends keyof WebSocketEventMap>(
      type: K,
      listener: (event: WSEvent<K, Schema["response"]>) => void,
      options?: boolean | AddEventListenerOptions,
   ) {
      return this.addEventListener(type, listener, options);
   }

   off<K extends keyof WebSocketEventMap>(
      type: K,
      listener: (this: WebSocket, ev: WebSocketEventMap[K]) => any,
      options?: boolean | EventListenerOptions,
   ) {
      this.ws.removeEventListener(type, listener, options);

      return this;
   }

   subscribe(
      onMessage: (event: WSEvent<"message", Schema["response"]>) => void,
      options?: boolean | AddEventListenerOptions,
   ) {
      return this.addEventListener("message", onMessage, options);
   }

   addEventListener<K extends keyof WebSocketEventMap>(
      type: K,
      listener: (event: WSEvent<K, Schema["response"]>) => void,
      options?: boolean | AddEventListenerOptions,
   ) {
      this.ws.addEventListener(
         type,
         (event) => {
            if (type === "message") {
               console.log(event);
               const data = parseMessageEvent(event as MessageEvent);

               listener({
                  event,
                  data,
               } as any);
            } else listener(event as any);
         },
         options,
      );

      return this;
   }

   removeEventListener<K extends keyof WebSocketEventMap>(
      type: K,
      listener: (this: WebSocket, ev: WebSocketEventMap[K]) => any,
      options?: boolean | EventListenerOptions,
   ) {
      this.off(type, listener, options);

      return this;
   }

   close() {
      this.ws.close();

      return this;
   }
}
