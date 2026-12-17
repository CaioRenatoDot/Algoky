import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAutosave } from '../src/lib/useAutosave.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const setup = (save = vi.fn((_: string) => Promise.resolve())) => ({
  save,
  ...renderHook(({ fn }) => useAutosave(fn, 'inicial'), { initialProps: { fn: save } }),
});

describe('useAutosave', () => {
  it('agrupa a digitação e salva só o último valor', async () => {
    const { save, result } = setup();
    act(() => result.current.schedule('a'));
    act(() => result.current.schedule('ab'));
    expect(result.current.status).toBe('pending');
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(save.mock.calls).toEqual([['ab']]);
    expect(result.current.status).toBe('saved');
  });

  it('salva o que está pendente ao sair da tela', () => {
    const { save, result, unmount } = setup();
    act(() => result.current.schedule('quase perdido'));
    unmount();
    expect(save.mock.calls).toEqual([['quase perdido']]);
  });

  it('não salva nada ao sair sem alterações', () => {
    const { save, unmount } = setup();
    unmount();
    expect(save).not.toHaveBeenCalled();
  });

  it('desfazer até o valor salvo cancela o envio e limpa o aviso', async () => {
    const { save, result } = setup();
    act(() => result.current.schedule('outro'));
    act(() => result.current.schedule('inicial'));
    expect(result.current.status).toBe('saved');
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(save).not.toHaveBeenCalled();
  });

  it('usa a função de salvar mais recente (ex.: linguagem trocada antes do envio)', async () => {
    const { save, result, rerender } = setup();
    const newer = vi.fn((_: string) => Promise.resolve());
    act(() => result.current.schedule('x'));
    rerender({ fn: newer });
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(save).not.toHaveBeenCalled();
    expect(newer.mock.calls).toEqual([['x']]);
  });

  it('voltar ao valor anterior durante um envio gera novo envio', async () => {
    let finish = () => {};
    const { save, result } = setup(
      vi.fn((_: string) => new Promise<void>((resolve) => (finish = resolve))),
    );
    act(() => result.current.schedule('b'));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    act(() => result.current.schedule('inicial'));
    await act(async () => finish());
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(save.mock.calls).toEqual([['b'], ['inicial']]);
  });

  it('depois de um erro, tenta de novo ao sair', async () => {
    const { save, result, unmount } = setup(
      vi.fn((_: string) => Promise.reject(new Error('sem rede'))),
    );
    act(() => result.current.schedule('x'));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(result.current.status).toBe('error');
    unmount();
    expect(save).toHaveBeenCalledTimes(2);
  });
});
