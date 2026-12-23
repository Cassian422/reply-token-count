# reply-token-count

A small [Claude Code](https://code.claude.com) mod that adds the number of tokens Claude wrote to the line that closes each reply. No extra line, no panel.

Before:

```
✻ Brewed for 13s · done 23:07
```

After:

```
✻ Brewed for 13s · done 23:07 · ↓ 2 222 tokens
```

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install reply-token-count --marketplace Cassian422/reply-token-count
```

Answer `y` to add the marketplace, then pick a scope.

Or from a shell:

```
claude plugin install reply-token-count --marketplace Cassian422/reply-token-count
```

## Good to know

- The count is the output tokens reported by the API for the whole reply, tool calls included. Tokens written by subagents are not counted.
- It works in the terminal only: the other apps do not draw this line.
- Replies finished before the mod was loaded keep the normal line, and so does a line that is waiting for background agents.
- The time is always shown as 24-hour.
- Nothing is sent anywhere, and the mod uses no tokens.

## License

MIT
