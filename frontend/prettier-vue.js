import { doc } from 'prettier';
import { parsers, printers } from 'prettier/plugins/html';

// Keep the opening tag's ">" in place and break only before "/>".
export default {
  parsers: { vue: parsers.vue, html: parsers.html },
  printers: {
    html: {
      ...printers.html,
      print(path, options, print, args) {
        const output = printers.html.print(path, options, print, args);
        if (!path.node.isSelfClosing || !path.node.attrs) {
          return output;
        }
        return doc.utils.mapDoc(output, (part) =>
          part === '/>' ? [doc.builders.hardline, part] : part,
        );
      },
    },
  },
};
