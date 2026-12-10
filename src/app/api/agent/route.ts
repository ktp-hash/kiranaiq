import { NextResponse } from 'next/server';
import { approveAgentTask, getShopSnapshot } from '@/lib/data-service';
import {
  boundedString,
  hasJsonContentType,
  isValidLocale,
  parseJsonBody,
} from '@/lib/api-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const snapshot = await getShopSnapshot();
  return NextResponse.json({ agentTasks: snapshot.agentTasks });
}

export async function POST(request: Request) {
  if (!hasJsonContentType(request)) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    );
  }

  const body = await parseJsonBody<{
    action?: unknown;
    taskId?: unknown;
    locale?: unknown;
  }>(request);

  if (!body) {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const taskId = boundedString(body.taskId, 80);
    if (body.action === 'approve_task' && taskId) {
      const locale = isValidLocale(body.locale) ? body.locale : 'en';
      const result = await approveAgentTask({
        taskId,
        locale,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    return NextResponse.json({ error: 'Invalid agent action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Agent action failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
