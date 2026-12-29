import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import CommonsPage from "@/pages/CommonsPage";

const mock = vi.hoisted(() => ({
  handlers: new Map<string,(payload: unknown)=>void>(),
  emit: vi.fn(), disconnect: vi.fn(),
}));
vi.mock("socket.io-client",()=>({
  io:()=>({
    connected:true, connect:vi.fn(), disconnect:mock.disconnect,
    on:(event:string, handler:(payload:unknown)=>void)=>mock.handlers.set(event,handler),
    volatile:{emit:mock.emit}, emit:mock.emit,
  }),
}));

it("keeps typing separate from movement and accepts a fresh snapshot on reconnect",()=>{
  const view=render(<CommonsPage/>);
  const wallet={coins:0,revision:2,balance:[10,5,3],items:[],outfit:"iris",hat:"none",skin:0};
  const data={id:7,wallet,players:[{...wallet,id:7,username:"Traveler",x:12,y:9}]};
  act(()=>mock.handlers.get("welcome")!(data));
  fireEvent.keyDown(window,{key:"d"});
  fireEvent.keyUp(window,{key:"d"});
  expect(mock.emit).toHaveBeenCalledWith("step","right");
  const input=screen.getByRole("textbox");
  fireEvent.keyDown(input,{key:"w"});
  expect(mock.emit).toHaveBeenCalledTimes(1);
  fireEvent.change(input,{target:{value:"Hi"}});
  fireEvent.click(screen.getByRole("button",{name:"Kirim"}));
  expect(mock.emit).toHaveBeenCalledWith("say",{scope:"near",text:"Hi"});
  act(()=>mock.handlers.get("disconnect")!(null));
  expect(screen.getByRole("img",{name:"Moonlit Commons"})).toBeTruthy();
  expect(screen.queryByRole("textbox")).toBeNull();
  act(()=>mock.handlers.get("welcome")!({...data,wallet:{...wallet,coins:3,revision:5}}));
  fireEvent.click(screen.getByRole("button",{name:"Toko & busana"}));
  fireEvent.click(screen.getByRole("button",{name:"Tukar 5"}));
  expect(mock.emit).toHaveBeenCalledWith("action",{kind:"exchange",value:"Stardust",revision:5});
  view.unmount();
  expect(mock.disconnect).toHaveBeenCalled();
});
