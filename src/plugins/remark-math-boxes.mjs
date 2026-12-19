import { visit } from 'unist-util-visit';

const NUMBERED_ENVS = new Set([
  'theorem',
  'lemma',
  'proposition',
  'corollary',
  'definition',
]);

const UNNUMBERED_ENVS = new Set(['proof', 'remark', 'note']);

/**
 * Turns Markdown container directives into classic Tarski-style math blocks:
 *   :::theorem[Quadratic convergence]{#thm-quad}
 *   ...
 *   :::
 * Automatically numbers Theorem 1, Lemma 2, Proposition 3, etc. per post.
 */
export default function remarkMathBoxes() {
  return (tree) => {
    let counter = 0;

    visit(tree, 'containerDirective', (node) => {
      const kind = (node.name || '').toLowerCase();
      const isNumbered = NUMBERED_ENVS.has(kind);
      if (!isNumbered && !UNNUMBERED_ENVS.has(kind)) return;

      const data = node.data || (node.data = {});
      const props = { className: ['math-env', `env-${kind}`] };
      if (node.attributes?.id) {
        props.id = node.attributes.id;
      }
      data.hName = 'div';
      data.hProperties = props;

      let labelText = '';
      if (node.children?.length && node.children[0].data?.directiveLabel) {
        const labelNode = node.children.shift();
        labelText = (labelNode.children || [])
          .map((c) => c.value || '')
          .join('')
          .trim();
      }

      const kindLabel = kind.charAt(0).toUpperCase() + kind.slice(1);
      const numPart = isNumbered ? ` ${++counter}` : '';
      const namePart = labelText ? ` (${labelText})` : '';
      const title = `${kindLabel}${numPart}${namePart}.`;

      node.children.unshift({
        type: 'paragraph',
        data: {
          hName: 'div',
          hProperties: { className: ['env-title'] },
        },
        children: [{ type: 'text', value: title }],
      });
    });
  };
}
