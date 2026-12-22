import { EngineCore, fixedClockFactory } from '@abyssal-rebirth/core';
import { DummyModule, ManualTicker } from '@abyssal-rebirth/core/testing';

const ticker = new ManualTicker();
const core = new EngineCore(fixedClockFactory(60), ticker.tickerRequest);
const module = new DummyModule();
core.addModule(module);
