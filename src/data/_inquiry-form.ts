/**
 * 全站唯一询盘表单定义（Single Source of Truth）。
 *
 * 字段（6 项，按用户指定顺序）：
 *   1. Full Name *      (fullName)
 *   2. Company *        (company)
 *   3. Email *          (email)
 *   4. Phone (optional) (phone)
 *   5. 附件              (attachment, 文件)
 *   6. Requirements     (requirements, 文本域)
 *
 * 任何带询盘表单的页面都必须复用这份配置，不得自行增删字段。
 * 提交方式：浏览器原生 POST → FormSubmit（见 src/components/ui/Form.astro）。
 */

import type { Form } from '~/types';

export const INQUIRY_FORM: Form = {
  inputs: [
    {
      type: 'text',
      name: 'fullName',
      label: 'Full Name *',
      placeholder: 'Jane Smith',
      autocomplete: 'name',
      required: true,
    },
    {
      type: 'text',
      name: 'company',
      label: 'Company *',
      placeholder: 'Acme Converting Co.',
      autocomplete: 'organization',
      required: true,
    },
    {
      type: 'email',
      name: 'email',
      label: 'Email *',
      placeholder: 'jane@acme-converting.com',
      autocomplete: 'email',
      required: true,
    },
    {
      type: 'tel',
      name: 'phone',
      label: 'Phone (optional)',
      placeholder: '+1 555 123 4567',
      autocomplete: 'tel',
    },
  ],
  textarea: {
    label: 'Requirements',
    name: 'requirements',
    rows: 6,
    required: true,
    placeholder:
      'What are you cutting? What is the current blade failing on? Any geometry, hardness, tolerance or delivery deadline we should know about.',
  },
  file: {
    name: 'attachment',
    label: 'Attachment (drawing, sample photo or spec sheet)',
    accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif,.dxf,.dwg,.step,.stp,.iges,.igs,.zip',
    multiple: true,
    maxTotalMb: 10,
    help: 'Optional. Drawings (PDF / DXF / DWG / STEP), sample photos or spec sheets — max 10 MB total.',
  },
  disclaimer: {
    label:
      'I agree to be contacted by Custom Machine Knives regarding this enquiry. My details will not be shared with third parties.',
  },
  button: 'Send Quote Request',
  description: 'Engineering typically responds within one business day (Mon–Fri, GMT+8).',
};

export default INQUIRY_FORM;
