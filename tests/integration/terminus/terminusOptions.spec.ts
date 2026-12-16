import jsLogger from '@map-colonies/js-logger';
import { Metrics } from '@map-colonies/telemetry';
import { SERVICES } from '../../../src/common/constants';
import { tracing } from '../../../src/common/tracing';
import { registerExternalValues } from '../../../src/containerConfig';
import { getTerminusOptions } from '../../../src/terminusOptions';

// eslint-disable-next-line @typescript-eslint/naming-convention
jest.mock('puppeteer', () => ({ __esModule: true, default: { launch: jest.fn().mockResolvedValue({}) } }));

describe('terminus options', function () {
  beforeEach(function () {
    jest.restoreAllMocks();
  });

  it('should register only the health check paths', async function () {
    const container = await registerExternalValues({
      override: [{ token: SERVICES.LOGGER, provider: { useValue: jsLogger({ enabled: false }) } }],
      useChild: true,
    });

    const options = getTerminusOptions(container);

    expect(Object.keys(options.healthChecks ?? {})).toEqual(['/liveness']);
  });

  it('should stop tracing and metrics when terminus calls onSignal', async function () {
    const stopTracing = jest.spyOn(tracing, 'stop').mockResolvedValue(undefined);
    const stopMetrics = jest.spyOn(Metrics.prototype, 'stop').mockResolvedValue(undefined);
    const container = await registerExternalValues({
      override: [{ token: SERVICES.LOGGER, provider: { useValue: jsLogger({ enabled: false }) } }],
      useChild: true,
    });

    await getTerminusOptions(container).onSignal?.();

    expect(stopTracing).toHaveBeenCalledTimes(1);
    expect(stopMetrics).toHaveBeenCalledTimes(1);
  });
});
