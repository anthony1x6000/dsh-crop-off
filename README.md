# dsh-crop-off

A DeepSeek Harness bundle that removes the Agent Crop ledger entirely.

[Agent Crop](https://github.com/oriliz/agent-crop) (`agent-crop-dsh`) is a
bookkeeping plugin: it registers eight `crop_*` tools, appends a crop protocol
to the system prompt, injects reminders at model steps, registers the
`crop-retro` skill, and ships a sidebar panel. This bundle disables its Loader
row before it mounts, so none of that exists.

## What it disables

One row, by id:

```yaml
- id: agent-crop-dsh
  disabled: true
```

The row is inserted by the `agent-crop-dsh` bundle. This bundle is layered
after it, so the override wins. There is no runtime plugin, no tool of its own,
and no client bundle.

Gone with the row:

- the `crop_*` tools (`crop_update`, `crop_work`, `crop_works`, `crop_health`,
  `crop_adjust`, `crop_review`, `crop_report`, `crop_confirm`);
- the crop protocol section in the system prompt;
- reminder and nudge injection at model steps;
- the `crop-retro` skill;
- the sidebar panel and its `crop` data routes.

## Install

From the Web GUI: **Plugins** → **Add plugin** → choose this directory. Or:

```bash
dsh plugin --profile web add link:/home/virt/Projects/dsh-plugins/dsh-crop-off
```

The bundle must be layered after `agent-crop-dsh`; installing it appends it to
the profile bundle list, which already satisfies that. If you reorder the list,
keep this bundle after Agent Crop.

## Verify

```bash
dsh --profile "$DSH_PROFILE" --dump-config | grep -A2 'id: agent-crop-dsh'
```

The row shows `disabled: true`, and a new session starts without the crop
reminder, without `crop_*` tools, and without the sidebar panel.

```bash
node --test test/*.test.mjs
```

## Restore

Remove the bundle (**Plugins** → `dsh-crop-off` → **Remove**, or
`plugin_manager remove_bundle`) or disable it. `agent-crop-dsh` mounts again on
the next start.

## What stays on disk

The `agent-crop-dsh` package and its local records under `~/.agentcrop`
(`events.jsonl`, `tasks/`, `reports/`, `blocks/`, `config.json`) are not
touched. The plugin no longer reads or writes them, but they are still there.

To wipe the old ledger yourself:

```bash
rm -rf ~/.agentcrop          # or $KIT_SHARED_HOME when it is set
```

The `dsh-crop-en` English overlay can stay installed; with Agent Crop gone it
has no host left to translate and is inert.

## Limits

- Patch-only bundle: no runtime plugin row, so nothing shows in the tool list.
- If a future Agent Crop release changes the row id, the patch matches nothing,
  the Loader logs a warning, and Crop mounts normally until the id is updated.
- Disabling the bundle restores the plugin, not any data.
