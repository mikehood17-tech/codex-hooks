const eventNames = [
  'permission-request',
  'post-compact',
  'post-tool-use',
  'pre-compact',
  'pre-tool-use',
  'session-start',
  'stop',
  'subagent-start',
  'subagent-stop',
  'user-prompt-submit',
]

const eventTitles = {
  'permission-request': 'Переход события PermissionRequest',
  'post-compact': 'Переход события PostCompact',
  'post-tool-use': 'Переход события PostToolUse',
  'pre-compact': 'Переход события PreCompact',
  'pre-tool-use': 'Переход события PreToolUse',
  'session-start': 'Переход события SessionStart',
  stop: 'Переход события Stop',
  'subagent-start': 'Переход события SubagentStart',
  'subagent-stop': 'Переход события SubagentStop',
  'user-prompt-submit': 'Переход события UserPromptSubmit',
}

function eventTool(id) {
  return {
    type: 'event',
    status: 'implemented',
    value: {
      id,
      title: eventTitles[id],
      owner: { kind: 'event', id, path: `src/events/${id}/` },
      schema: {
        input: `schema/api/openai-codex/generated/${id}.command.input.schema.json`,
        rule: `src/events/${id}/${id}.rule.schema.json`,
        output: `schema/api/openai-codex/generated/${id}.command.output.schema.json`,
      },
      adapters: ['hook', 'cli'],
      adapter_status: { hook: 'implemented', cli: 'implemented' },
      gates: ['GATE-EVENT-TRIPLE-01', 'GATE-TOOLS-OBJECT-TREE-01'],
    },
    method: {
      describe: { kind: 'describe' },
      invoke: { kind: 'execute', target: 'src/core/run.mjs' },
      verify: { kind: 'verify' },
    },
  }
}

function featureTool(id, title) {
  return {
    type: 'feature',
    status: 'implemented',
    value: {
      id,
      title,
      owner: { kind: 'feature', id, path: `src/features/${id}/` },
      schema: { feature: `src/features/${id}/schema.json` },
      adapters: ['cli', 'mcp', 'web'],
      adapter_status: { cli: 'implemented', mcp: 'roadmap', web: 'roadmap' },
      gates: ['GATE-FEATURE-MODULE-01', 'GATE-TOOLS-OBJECT-TREE-01'],
    },
    method: {
      describe: { kind: 'describe' },
      verify: { kind: 'verify' },
    },
  }
}

function fnTool(id, title, target, examples = []) {
  return {
    type: 'fn',
    status: 'implemented',
    value: {
      id,
      title,
      owner: { kind: 'fn', id, path: target },
      adapters: ['cli', 'mcp', 'web'],
      adapter_status: { cli: 'implemented', mcp: 'roadmap', web: 'roadmap' },
      gates: ['GATE-OWNER-INTERFACE-01', 'GATE-TOOLS-OBJECT-TREE-01'],
      examples,
    },
    method: {
      describe: { kind: 'describe' },
      invoke: { kind: 'execute', target },
      verify: { kind: 'verify' },
    },
  }
}

function systemTool(id, title, schemaPath) {
  return {
    type: 'system',
    status: 'implemented',
    value: {
      id,
      title,
      owner: { kind: 'system', id, path: schemaPath },
      schema: { data: schemaPath },
      adapters: ['cli', 'mcp', 'web'],
      adapter_status: { cli: 'implemented', mcp: 'roadmap', web: 'roadmap' },
      gates: ['GATE-DATA-ONTOLOGY-01', 'GATE-TOOLS-OBJECT-TREE-01'],
    },
    method: {
      describe: { kind: 'describe' },
      verify: { kind: 'verify' },
    },
  }
}

function helpTool(id, title, methodKind, target) {
  return {
    type: 'help',
    status: 'implemented',
    value: {
      id,
      title,
      owner: { kind: 'help', id, path: 'src/tools/index.mjs' },
      schema: { tools: 'schema/tools.schema.json' },
      adapters: ['cli', 'mcp', 'web'],
      adapter_status: { cli: 'implemented', mcp: 'roadmap', web: 'roadmap' },
      gates: ['GATE-TOOLS-OBJECT-TREE-01', 'GATE-OWNER-INTERFACE-01'],
    },
    method: {
      [methodKind]: { kind: methodKind, target },
    },
  }
}

export const TOOLS_CATALOG = Object.freeze({
  version: '0.1.0',
  tools: {
    events: Object.freeze(Object.fromEntries(eventNames.map(id => [id, eventTool(id)]))),
    features: Object.freeze({
      'bash-command': featureTool('bash-command', 'Сопоставление команд Bash'),
      'block-first-time': featureTool('block-first-time', 'Ограничение состояния первого срабатывания'),
    }),
    fn: Object.freeze({
      'policy.requirements.list': fnTool('policy.requirements.list', 'Показать требования политики', 'src/policy/user.mjs', ['codex-hooks policy requirements list']),
      'policy.requirements.sync': fnTool('policy.requirements.sync', 'Проверить синхронизацию требований и правил политики', 'src/policy/user.mjs', ['codex-hooks policy requirements sync']),
      'policy.compile': fnTool('policy.compile', 'Скомпилировать правила политики', 'src/policy/user.mjs', ['codex-hooks policy compile --user policy/user.json --out policy/rules --write']),
      'runtime.run': fnTool('runtime.run', 'Выполнить входные данные одного хука', 'src/core/run.mjs', ['codex-hooks run test/fixtures/pre-tool-use-bash-rm.json']),
      'runtime.verify-command': fnTool('runtime.verify-command', 'Проверить команду через среду выполнения PreToolUse', 'src/core/run.mjs', ['codex-hooks policy verify-command --event pre-tool-use --command "rm -rf target" --expect block']),
      'deploy.render-hooks': fnTool('deploy.render-hooks', 'Сформировать конфигурацию хуков Codex', 'src/deploy/index.mjs', ['codex-hooks render-hooks']),
      'deploy.doctor': fnTool('deploy.doctor', 'Проверить готовность к установке', 'src/deploy/index.mjs', ['codex-hooks doctor']),
      'deploy.install': fnTool('deploy.install', 'Создать или применить план установки', 'src/deploy/index.mjs', ['codex-hooks install --target project']),
      'logs.read': fnTool('logs.read', 'Прочитать конец журнала среды выполнения', 'src/log/index.mjs', ['codex-hooks logs']),
      'status.read': fnTool('status.read', 'Показать сводку состояния среды выполнения', 'src/status/index.mjs', ['codex-hooks status']),
    }),
    system: Object.freeze({
      config: systemTool('config', 'Данные конфигурации среды выполнения', 'schema/config.schema.json'),
      deploy: systemTool('deploy', 'Результат установки', 'schema/deploy.schema.json'),
      log: systemTool('log', 'Журнал среды выполнения', 'schema/log.schema.json'),
      profile: systemTool('profile', 'Выбор профиля', 'schema/profile.schema.json'),
      status: systemTool('status', 'Состояние среды выполнения и хуков', 'schema/status.schema.json'),
      tools: systemTool('tools', 'Внешнее дерево вызываемых объектов инструментов', 'schema/tools.schema.json'),
    }),
    help: Object.freeze({
      'tools.help.list': helpTool('tools.help.list', 'Показать доступные объекты инструментов', 'list', 'src/tools/index.mjs'),
      'tools.help.describe': helpTool('tools.help.describe', 'Описать объект инструмента', 'describe', 'src/tools/index.mjs'),
      'tools.help.render': helpTool('tools.help.render', 'Сформировать справку адаптера по объектам инструментов', 'render', 'src/tools/index.mjs'),
    }),
  },
})
