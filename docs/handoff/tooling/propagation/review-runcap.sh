#!/bin/bash
cd /tmp/claude-0/s/818727980211/scratchpad/review8/build
for s in "" backend-development frontend-development web-app-development ai-automation ai-agent-development workflow-automation custom-ai-development; do
  n=${s:-index}; u=http://localhost:3703/services${s:+/$s}
  node capture.js $n $u 1440,390 all 6000 >> meta.jsonl 2>>cap.err
  node capture.js $n $u 320,375,430 none 5000 >> meta.jsonl 2>>cap.err
done
echo done
