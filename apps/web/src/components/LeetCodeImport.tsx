import {
  IMPORT_REVIEWS_PER_DAY,
  PROBLEMS_BY_SLUG,
  matchLeetCodeList,
  type LeetCodeImportResult,
  type LeetCodeRecent,
  type MutationResponse,
  type User,
} from '@algoky/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CloudDownload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api, errorMessage } from '../lib/api.ts';
import { Button } from './ui/Button.tsx';
import { Checkbox } from './ui/Checkbox.tsx';
import { Field, Textarea } from './ui/Field.tsx';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Traz para o Algoky o que a pessoa já resolveu no LeetCode: colando uma lista
 * (números, links, títulos) ou buscando as soluções recentes do perfil público.
 */
export function LeetCodeImport({ me }: { me: User }) {
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [scheduleReviews, setScheduleReviews] = useState(true);
  const match = useMemo(() => matchLeetCodeList(text), [text]);

  const recent = useMutation({
    mutationFn: () => api.get<LeetCodeRecent>('/api/import/leetcode/recent'),
    onSuccess: ({ slugs, outsideCatalog }) => {
      const fresh = slugs.filter((s) => !match.slugs.includes(s));
      if (fresh.length) setText((t) => [t.trimEnd(), ...fresh].filter(Boolean).join('\n'));
      const outside = outsideCatalog
        ? ` (${plural(outsideCatalog, 'outra está', 'outras estão')} fora do catálogo)`
        : '';
      toast.success(
        slugs.length
          ? `${plural(slugs.length, 'solução recente encontrada', 'soluções recentes encontradas')} no catálogo${outside}.`
          : `Nenhuma solução recente do catálogo${outside}.`,
        { description: 'O LeetCode mostra só as 20 soluções aceitas mais recentes.' },
      );
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const save = useMutation({
    mutationFn: () =>
      api.post<MutationResponse<LeetCodeImportResult>>('/api/import/leetcode', {
        slugs: match.slugs,
        scheduleReviews,
      }),
    onSuccess: ({ data, newAchievements }) => {
      setText('');
      void qc.invalidateQueries();
      const parts = [
        data.alreadySolved.length &&
          `${plural(data.alreadySolved.length, 'já estava resolvido', 'já estavam resolvidos')}`,
        data.reviewsScheduled &&
          `${plural(data.reviewsScheduled, 'revisão agendada', 'revisões agendadas')}`,
        newAchievements.length && `${plural(newAchievements.length, 'conquista', 'conquistas')}`,
      ].filter(Boolean);
      toast.success(
        `${plural(data.imported.length, 'problema importado', 'problemas importados')}.`,
        parts.length ? { description: parts.join(' · ') } : undefined,
      );
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const count = match.slugs.length;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Já resolveu problemas no LeetCode? Marque-os como resolvidos aqui. Eles não dão XP nem
        contam para a meta do dia, só entram no seu progresso.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          icon={<CloudDownload className="h-4 w-4" />}
          loading={recent.isPending}
          disabled={!me.leetcodeUsername}
          onClick={() => recent.mutate()}
        >
          Buscar soluções recentes
        </Button>
        <span className="text-xs text-muted">
          {me.leetcodeUsername
            ? `Do perfil público @${me.leetcodeUsername}.`
            : 'Informe seu usuário do LeetCode em Perfil para usar.'}
        </span>
      </div>

      <Field
        label="Problemas resolvidos"
        htmlFor="leetcode-import"
        hint="Um por linha, ou separados por vírgula: números (15), links, slugs (two-sum) ou títulos."
      >
        <Textarea
          id="leetcode-import"
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'1\nhttps://leetcode.com/problems/3sum/\nValid Anagram'}
          spellCheck={false}
        />
      </Field>

      {text.trim() && (
        <div className="space-y-1 text-sm" aria-live="polite">
          <p>
            <span className="font-medium">
              {plural(count, 'problema reconhecido', 'problemas reconhecidos')}
            </span>
            {count > 0 && (
              <span className="text-muted">
                {': '}
                {match.slugs
                  .slice(0, 6)
                  .map((s) => PROBLEMS_BY_SLUG.get(s)!.title)
                  .join(', ')}
                {count > 6 && ` e mais ${count - 6}`}
              </span>
            )}
          </p>
          {match.unknown.length > 0 && (
            <p className="text-muted">
              Fora do catálogo ou não reconhecido: {match.unknown.slice(0, 5).join(', ')}
              {match.unknown.length > 5 && ` e mais ${match.unknown.length - 5}`}
            </p>
          )}
        </div>
      )}

      <Checkbox
        checked={scheduleReviews}
        onChange={setScheduleReviews}
        description={`Até ${IMPORT_REVIEWS_PER_DAY} por dia a partir de amanhã, para não lotar a fila.`}
      >
        Agendar revisões
      </Checkbox>

      <div>
        <Button
          type="button"
          disabled={count === 0}
          loading={save.isPending}
          onClick={() => save.mutate()}
        >
          {count ? `Marcar ${count} como resolvidos` : 'Marcar como resolvidos'}
        </Button>
      </div>
    </div>
  );
}
