import {
  ContactApiError,
  getApiBaseUrl,
  getClientDataValues,
  getPublicKey,
  sanitizeContactPayload,
  sendContactRequest,
} from "./clientData";

export const DEFAULT_CONTACT_FIELD_LABELS = {
  fullName: "Họ và tên",
  name: "Họ và tên",
  phone: "Số điện thoại / Zalo",
  email: "Email",
  address: "Địa chỉ / Khu vực công trình",
  serviceType: "Hạng mục quan tâm",
  note: "Nội dung / Ghi chú",
  message: "Nội dung",
};

const TECHNICAL_KEYS_REGEX = /^(publickey|public_key|token|csrf|honeypot|hp|formid|form_id|_)/i;
const PHONE_CLEAN_REGEX = /[\s.-]/g;
const VN_PHONE_REGEX = /^(84|0[35789])[0-9]{8}$/;
const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const safeText = (value, fallback = "") => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
};

/**
 * Kiểm tra backend Contact đã sẵn sàng (có PUBLIC_KEY) hay chưa
 */
export const isContactBackendAvailable = () => Boolean(getPublicKey());

/**
 * Kiểm tra môi trường xem trước local (chưa inject bất kỳ thông tin backend nào)
 */
export const isContactLocalPreviewMode = () => {
  if (typeof window === "undefined") return false;
  return (
    !getPublicKey() &&
    !getApiBaseUrl() &&
    !window.CLIENT_ID &&
    !Array.isArray(window.DATA) &&
    !Array.isArray(window.TEMPLATE_MODULES)
  );
};

/**
 * Tạo tiêu đề email (subject) rõ ràng theo nội dung form
 */
export const buildContactSubject = (values = {}, customSubject = "") => {
  const explicit = safeText(customSubject || values.subject);
  if (explicit) return explicit;

  const serviceType = safeText(values.serviceType);
  const fullName = safeText(values.fullName || values.name);

  if (serviceType && fullName) {
    return `Yêu cầu báo giá: ${serviceType} - ${fullName}`;
  }
  if (fullName) {
    return `Yêu cầu liên hệ từ website - ${fullName}`;
  }
  return "Liên hệ từ website";
};

/**
 * Tạo payload phẳng với tên key tiếng Việt dễ đọc cho email & notification CMS
 * Không chứa publickey, field kỹ thuật, token, honeypot hay giá trị rỗng.
 */
export const buildContactPayload = (values = {}, options = {}) => {
  const { subject = "", formFields = [], labelMap = {} } = options;

  const resolvedLabels = { ...DEFAULT_CONTACT_FIELD_LABELS, ...labelMap };
  if (Array.isArray(formFields)) {
    for (const field of formFields) {
      if (field && typeof field === "object" && safeText(field.name) && safeText(field.label)) {
        resolvedLabels[safeText(field.name)] = safeText(field.label);
      }
    }
  }

  const rawFlat = {
    subject: buildContactSubject(values, subject),
  };

  for (const [key, rawVal] of Object.entries(values || {})) {
    if (key === "subject" || TECHNICAL_KEYS_REGEX.test(key)) continue;

    const labelKey = resolvedLabels[key] || key;
    if (!labelKey) continue;

    // Gán vào rawFlat (sanitizeContactPayload sẽ làm phẳng object/array và bỏ rỗng)
    rawFlat[labelKey] = rawVal;
  }

  return sanitizeContactPayload(rawFlat);
};

export const DEFAULT_CONTACT_VALIDATION_MESSAGES = {
  fullNameRequired: "Vui lòng nhập họ và tên của bạn",
  fullNameMin: "Họ và tên quá ngắn",
  fullNameMax: "Họ và tên quá dài (tối đa 120 ký tự)",
  contactRequired: "Vui lòng nhập số điện thoại hoặc email liên hệ",
  phoneRequired: "Vui lòng nhập số điện thoại hoặc Zalo",
  phoneInvalid: "Số điện thoại không đúng định dạng (VD: 0988123456)",
  emailRequired: "Vui lòng nhập địa chỉ email",
  emailInvalid: "Địa chỉ email không đúng định dạng",
  addressRequired: "Vui lòng nhập địa chỉ hoặc khu vực công trình",
  addressMax: "Địa chỉ quá dài (tối đa 300 ký tự)",
  noteRequired: "Vui lòng nhập nội dung hoặc nhu cầu tư vấn",
  noteMax: "Nội dung ghi chú quá dài (tối đa 2000 ký tự)",
};

const nonEmptyText = (value, fallback) => {
  const s = safeText(value);
  return s || fallback;
};

/**
 * Kiểm tra hợp lệ dữ liệu form liên hệ phía client theo CONTACT_MODULE.md
 * - Bắt buộc có họ tên và ít nhất số điện thoại hoặc email đúng định dạng
 */
export const validateContactForm = (values = {}, options = {}) => {
  const {
    requireAddress = true,
    requirePhone = true,
    requireEmail = false,
    requireNote = false,
    messages = {},
  } = options;
  const msg = { ...DEFAULT_CONTACT_VALIDATION_MESSAGES, ...messages };
  const errors = {};

  const fullName = safeText(values.fullName || values.name);
  if (!fullName) {
    errors.fullName = msg.fullNameRequired;
  } else if (fullName.length < 2) {
    errors.fullName = msg.fullNameMin;
  } else if (fullName.length > 120) {
    errors.fullName = msg.fullNameMax;
  }

  const rawPhone = safeText(values.phone);
  const rawEmail = safeText(values.email);

  if (!rawPhone && !rawEmail) {
    errors.phone = msg.contactRequired;
  } else {
    if (requirePhone && !rawPhone) {
      errors.phone = msg.phoneRequired;
    } else if (rawPhone) {
      const cleanedPhone = rawPhone.replace(PHONE_CLEAN_REGEX, "");
      if (!VN_PHONE_REGEX.test(cleanedPhone)) {
        errors.phone = msg.phoneInvalid;
      }
    }

    if (requireEmail && !rawEmail) {
      errors.email = msg.emailRequired;
    } else if (rawEmail && !SIMPLE_EMAIL_REGEX.test(rawEmail)) {
      errors.email = msg.emailInvalid;
    }
  }

  if (requireAddress && "address" in values) {
    const address = safeText(values.address);
    if (!address) {
      errors.address = msg.addressRequired;
    } else if (address.length > 300) {
      errors.address = msg.addressMax;
    }
  }

  if ("note" in values || requireNote) {
    const note = safeText(values.note);
    if (requireNote && !note) {
      errors.note = msg.noteRequired;
    } else if (note && note.length > 2000) {
      errors.note = msg.noteMax;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Chuẩn hóa kết quả gửi Contact dùng chung cho mọi form liên hệ
 * Phân biệt rạch ròi giữa gửi backend thật (isMock: false) và xem trước mock (isMock: true).
 */
export const submitContactForm = async (values = {}, options = {}) => {
  const {
    skipValidation = false,
    validationOptions = {},
    allowMockPreview = false,
    subject = "",
    formFields = [],
    labelMap = {},
  } = options;

  if (!skipValidation) {
    const validation = validateContactForm(values, validationOptions);
    if (!validation.valid) {
      return {
        success: false,
        isMock: false,
        source: "validation",
        errorCode: "VALIDATION_ERROR",
        status: 400,
        errors: validation.errors,
        message: Object.values(validation.errors)[0] || "Vui lòng kiểm tra lại thông tin đã nhập.",
      };
    }
  }

  const payload = buildContactPayload(values, { subject, formFields, labelMap });

  // Nếu có PUBLIC_KEY -> gửi request thật tới backend
  if (isContactBackendAvailable()) {
    try {
      const res = await sendContactRequest(payload);
      return {
        success: true,
        isMock: false,
        source: "backend",
        data: res.data ?? 1,
        payload,
        message: res.message || "Gửi yêu cầu liên hệ thành công.",
      };
    } catch (error) {
      const errCode = error instanceof ContactApiError ? error.code : "CONTACT_API_ERROR";
      const status = error instanceof ContactApiError ? error.status : null;
      const message =
        error?.message ||
        "Không thể gửi thông tin liên hệ lúc này. Vui lòng gọi trực tiếp hotline để được hỗ trợ ngay.";

      return {
        success: false,
        isMock: false,
        source: "backend",
        errorCode: errCode,
        status,
        payload,
        message,
      };
    }
  }

  // Không giả lập API thành công nếu không phải chế độ mock preview được phép
  if (allowMockPreview && isContactLocalPreviewMode()) {
    return {
      success: true,
      isMock: true,
      source: "mock",
      data: null,
      payload,
      message:
        "Đang ở chế độ xem trước template (chưa gắn PUBLIC_KEY backend). Dữ liệu đã được kiểm tra hợp lệ.",
    };
  }

  return {
    success: false,
    isMock: false,
    source: "backend",
    errorCode: "MISSING_PUBLIC_KEY",
    status: 403,
    payload,
    message:
      "Chưa có cấu hình gửi liên hệ (thiếu PUBLIC_KEY). Vui lòng liên hệ trực tiếp qua hotline.",
  };
};

/**
 * Đọc cấu hình và text UI của Contact từ template.json / window.DATA qua clientData theo scope
 */
export const getContactUiConfig = async (scope = { pageName: "Home", layoutName: "Contact" }) => {
  const resolvedScope = {
    pageName: scope?.pageName || "Home",
    layoutName: scope?.layoutName || "Contact",
  };

  const [
    title,
    subtitle,
    infoTitle,
    infoDesc,
    workshopLabel,
    showroomLabel,
    hotlineLabel,
    emailLabel,
    workHoursLabel,
    hotline,
    zalo,
    email,
    addressWorkshop,
    addressShowroom,
    workHours,
    guaranteeText,
    formTitle,
    formSubtitle,
    successTitle,
    successMessage,
    serviceOptions,
    submitText,
    submittingText,
    privacyNote,
    errorGeneric,
    errorMissingKey,
    mockTitle,
    mockNotice,
    validationMessages,
    formFields,
  ] = await getClientDataValues(
    [
      "contact_title",
      "contact_subtitle",
      "contact_info_title",
      "contact_info_desc",
      "contact_workshop_label",
      "contact_showroom_label",
      "contact_hotline_label",
      "contact_email_label",
      "contact_work_hours_label",
      "contact_hotline",
      "contact_zalo",
      "contact_email",
      "contact_address_workshop",
      "contact_address_showroom",
      "contact_work_hours",
      "contact_guarantee_text",
      "contact_form_title",
      "contact_form_subtitle",
      "contact_success_title",
      "contact_success_message",
      "contact_service_options",
      "contact_submit_text",
      "contact_submitting_text",
      "contact_privacy_note",
      "contact_error_generic",
      "contact_error_missing_key",
      "contact_mock_title",
      "contact_mock_notice",
      "contact_validation_messages",
      "contact_form_fields",
    ],
    resolvedScope
  );

  const normalizedValidationMessages = {
    ...DEFAULT_CONTACT_VALIDATION_MESSAGES,
    ...(validationMessages && typeof validationMessages === "object"
      ? Object.fromEntries(
          Object.entries(validationMessages).filter(
            ([, v]) => typeof v === "string" && v.trim()
          )
        )
      : {}),
  };

  return {
    title: nonEmptyText(title, "Liên hệ ngay để nhận dự toán chi tiết"),
    subtitle: nonEmptyText(
      subtitle,
      "Đội ngũ kỹ thuật PDTeam sẵn sàng có mặt tại công trình trong vòng 24h để đo đạc và tư vấn giải pháp tối ưu chi phí."
    ),
    infoTitle: nonEmptyText(infoTitle, "Thông tin xưởng & văn phòng PDTeam"),
    infoDesc: nonEmptyText(
      infoDesc,
      "Quý khách có thể trực tiếp ghé thăm xưởng sản xuất để kiểm tra mẫu góc nhôm, máy móc gia công và chất lượng đường bắn keo ép góc trước khi ký kết hợp đồng."
    ),
    workshopLabel: nonEmptyText(workshopLabel, "Xưởng gia công cơ khí"),
    showroomLabel: nonEmptyText(showroomLabel, "Showroom trưng bày mẫu"),
    hotlineLabel: nonEmptyText(hotlineLabel, "Hotline kỹ thuật (24/7)"),
    emailLabel: nonEmptyText(emailLabel, "Email tiếp nhận bản vẽ"),
    workHoursLabel: nonEmptyText(workHoursLabel, "Giờ làm việc"),
    hotline: nonEmptyText(hotline, "0988.123.456"),
    zalo: nonEmptyText(zalo, "0988.123.456"),
    email: nonEmptyText(email, "cuanhomkinh.pdteam@gmail.com"),
    addressWorkshop: nonEmptyText(addressWorkshop, "KCN Lại Yên, Hoài Đức, Hà Nội"),
    addressShowroom: nonEmptyText(addressShowroom, "Số 48 Đường Lê Văn Lương, Cầu Giấy, Hà Nội"),
    workHours: nonEmptyText(workHours, "07:30 - 18:30 (Thứ 2 đến Chủ Nhật)"),
    guaranteeText: nonEmptyText(
      guaranteeText,
      "Cam kết bảo hành 10 năm profile nhôm chính hãng, xử lý bảo trì trong 24h kể từ khi nhận phản hồi."
    ),
    formTitle: nonEmptyText(formTitle, "Gửi yêu cầu tư vấn & nhận báo giá"),
    formSubtitle: nonEmptyText(
      formSubtitle,
      "Vui lòng điền thông tin bên dưới, kỹ sư PDTeam sẽ liên hệ tư vấn giải pháp và báo giá chi tiết trong 30 phút."
    ),
    successTitle: nonEmptyText(successTitle, "Gửi yêu cầu thành công!"),
    successMessage: nonEmptyText(
      successMessage,
      "Cảm ơn quý khách. Kỹ sư PDTeam đã tiếp nhận thông tin và sẽ gọi lại cho quý khách trong thời gian sớm nhất."
    ),
    serviceOptions:
      Array.isArray(serviceOptions) && serviceOptions.length
        ? serviceOptions
        : [
            "Cửa nhôm Xingfa nhập khẩu hệ 55 (mở quay / lùa)",
            "Cửa nhôm Slim siêu mỏng Panorama (nội & ngoại thất)",
            "Cửa trượt quay 4 cánh thông minh (không ray dưới)",
            "Vách kính mặt dựng, lan can & cabin kính cường lực",
            "Trọn gói cửa cho toàn bộ nhà phố / biệt thự",
          ],
    submitText: nonEmptyText(submitText, "Gửi yêu cầu báo giá & khảo sát"),
    submittingText: nonEmptyText(submittingText, "Đang gửi yêu cầu..."),
    privacyNote: nonEmptyText(
      privacyNote,
      "PDTeam cam kết bảo mật tuyệt đối thông tin khách hàng. Không gọi làm phiền ngoài giờ hành chính."
    ),
    errorGeneric: nonEmptyText(
      errorGeneric,
      "Không thể gửi thông tin liên hệ lúc này. Vui lòng gọi trực tiếp hotline để được hỗ trợ ngay."
    ),
    errorMissingKey: nonEmptyText(
      errorMissingKey,
      "Chưa có cấu hình gửi liên hệ (thiếu PUBLIC_KEY). Vui lòng liên hệ trực tiếp qua hotline."
    ),
    mockTitle: nonEmptyText(mockTitle, "Chế độ xem trước template"),
    mockNotice: nonEmptyText(
      mockNotice,
      "Đang ở chế độ xem trước template (chưa gắn PUBLIC_KEY backend). Dữ liệu đã được kiểm tra hợp lệ."
    ),
    validationMessages: normalizedValidationMessages,
    formFields: Array.isArray(formFields) ? formFields : [],
  };
};
