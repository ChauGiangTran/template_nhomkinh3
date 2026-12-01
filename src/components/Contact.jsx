import React, { useState, useEffect, useRef } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  AlertCircle,
  ShieldCheck,
  Info,
} from "lucide-react";
import {
  getContactUiConfig,
  submitContactForm,
  validateContactForm,
} from "../utils/contactData";

const CheckIcon = () => (
  <svg
    className="w-4 h-4 text-brand-950"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

export default function Contact({
  preselectedService,
  pageName = "Home",
  layoutName = "Contact",
  customSubject = "",
}) {
  const [content, setContent] = useState({
    title: "Liên hệ ngay để nhận dự toán chi tiết",
    subtitle:
      "Đội ngũ kỹ thuật PDTeam sẵn sàng có mặt tại công trình trong vòng 24h để đo đạc và tư vấn giải pháp tối ưu chi phí.",
    infoTitle: "Thông tin xưởng & văn phòng PDTeam",
    infoDesc:
      "Quý khách có thể trực tiếp ghé thăm xưởng sản xuất để kiểm tra mẫu góc nhôm, máy móc gia công và chất lượng đường bắn keo ép góc trước khi ký kết hợp đồng.",
    workshopLabel: "Xưởng gia công cơ khí",
    showroomLabel: "Showroom trưng bày mẫu",
    hotlineLabel: "Hotline kỹ thuật (24/7)",
    emailLabel: "Email tiếp nhận bản vẽ",
    workHoursLabel: "Giờ làm việc",
    hotline: "0988.123.456",
    zalo: "0988.123.456",
    email: "cuanhomkinh.pdteam@gmail.com",
    addressWorkshop: "KCN Lại Yên, Hoài Đức, Hà Nội",
    addressShowroom: "Số 48 Đường Lê Văn Lương, Cầu Giấy, Hà Nội",
    workHours: "07:30 - 18:30 (Thứ 2 đến Chủ Nhật)",
    guaranteeText:
      "Cam kết bảo hành 10 năm profile nhôm chính hãng, xử lý bảo trì trong 24h kể từ khi nhận phản hồi.",
    formTitle: "Gửi yêu cầu tư vấn & nhận báo giá",
    formSubtitle:
      "Vui lòng điền thông tin bên dưới, kỹ sư PDTeam sẽ liên hệ tư vấn giải pháp và báo giá chi tiết trong 30 phút.",
    successTitle: "Gửi yêu cầu thành công!",
    successMessage:
      "Cảm ơn quý khách. Kỹ sư PDTeam đã tiếp nhận thông tin và sẽ gọi lại cho quý khách trong thời gian sớm nhất.",
    serviceOptions: [
      "Cửa nhôm Xingfa nhập khẩu hệ 55 (mở quay / lùa)",
      "Cửa nhôm Slim siêu mỏng Panorama (nội & ngoại thất)",
      "Cửa trượt quay 4 cánh thông minh (không ray dưới)",
      "Vách kính mặt dựng, lan can & cabin kính cường lực",
      "Trọn gói cửa cho toàn bộ nhà phố / biệt thự",
    ],
    submitText: "Gửi yêu cầu báo giá & khảo sát",
    submittingText: "Đang gửi yêu cầu...",
    privacyNote:
      "PDTeam cam kết bảo mật tuyệt đối thông tin khách hàng. Không gọi làm phiền ngoài giờ hành chính.",
    errorGeneric:
      "Không thể gửi thông tin liên hệ lúc này. Vui lòng gọi trực tiếp hotline để được hỗ trợ ngay.",
    errorMissingKey:
      "Chưa có cấu hình gửi liên hệ (thiếu PUBLIC_KEY). Vui lòng liên hệ trực tiếp qua hotline.",
    mockTitle: "Chế độ xem trước template",
    mockNotice:
      "Đang ở chế độ xem trước template (chưa gắn PUBLIC_KEY backend). Dữ liệu đã được kiểm tra hợp lệ.",
    validationMessages: {},
    formFields: [],
  });

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    serviceType: "Cửa nhôm Xingfa nhập khẩu hệ 55 (mở quay / lùa)",
    note: "",
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({
    submitting: false,
    success: false,
    isMock: false,
    error: "",
  });

  const submitLockRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const loaded = await getContactUiConfig({ pageName, layoutName });
        if (!active) return;

        setContent(loaded);
        if (Array.isArray(loaded.serviceOptions) && loaded.serviceOptions.length > 0 && !preselectedService) {
          setFormData((prev) => ({
            ...prev,
            serviceType: loaded.serviceOptions.includes(prev.serviceType)
              ? prev.serviceType
              : loaded.serviceOptions[0],
          }));
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu Contact:", err);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [pageName, layoutName, preselectedService]);

  // Update selected service if passed from Services section
  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, serviceType: preselectedService }));
    }
  }, [preselectedService]);

  const hasEmailField =
    Array.isArray(content.formFields) && content.formFields.some((f) => f.name === "email");

  const getSubmissionPayloadValues = () => {
    const base = {
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      serviceType: formData.serviceType,
      note: formData.note,
    };
    if (hasEmailField || formData.email.trim()) {
      base.email = formData.email;
    }
    return base;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (status.error || status.success) {
      setStatus((prev) => ({ ...prev, error: "", success: false, isMock: false }));
    }
  };

  const validate = () => {
    const values = getSubmissionPayloadValues();
    const validation = validateContactForm(values, {
      requireAddress: true,
      requirePhone: !hasEmailField || !formData.email.trim(),
      requireEmail: false,
      messages: content.validationMessages,
    });
    setErrors(validation.errors);
    return validation.valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status.submitting || submitLockRef.current) return;
    if (!validate()) return;

    submitLockRef.current = true;
    setStatus({ submitting: true, success: false, isMock: false, error: "" });

    try {
      const result = await submitContactForm(getSubmissionPayloadValues(), {
        skipValidation: true,
        allowMockPreview: true,
        subject: customSubject,
        formFields: content.formFields,
      });

      if (!result.success) {
        if (result.errors) {
          setErrors(result.errors);
        }
        setStatus({
          submitting: false,
          success: false,
          isMock: false,
          error: result.message || content.errorGeneric,
        });
        return;
      }

      setStatus({
        submitting: false,
        success: true,
        isMock: Boolean(result.isMock),
        error: "",
      });

      // Chỉ reset form khi gửi thành công
      setFormData({
        fullName: "",
        phone: "",
        email: "",
        address: "",
        serviceType:
          content.serviceOptions[0] || "Cửa nhôm Xingfa nhập khẩu hệ 55 (mở quay / lùa)",
        note: "",
      });
    } catch (err) {
      console.error("Gửi liên hệ thất bại:", err);
      setStatus({
        submitting: false,
        success: false,
        isMock: false,
        error: err?.message || content.errorGeneric,
      });
    } finally {
      submitLockRef.current = false;
    }
  };

  const getFieldMeta = (fieldName, defaultLabel, defaultPlaceholder) => {
    if (Array.isArray(content.formFields)) {
      const found = content.formFields.find((f) => f.name === fieldName);
      if (found) {
        return {
          label: found.label || defaultLabel,
          placeholder: found.placeholder || defaultPlaceholder,
        };
      }
    }
    return { label: defaultLabel, placeholder: defaultPlaceholder };
  };

  const fullNameMeta = getFieldMeta("fullName", "Họ và tên của bạn", "Ví dụ: Anh Tuấn");
  const phoneMeta = getFieldMeta("phone", "Số điện thoại / Zalo", "Ví dụ: 0988123456");
  const emailMeta = getFieldMeta("email", "Email liên hệ", "Ví dụ: email@domain.com");
  const addressMeta = getFieldMeta(
    "address",
    "Địa chỉ / Khu vực công trình",
    "Ví dụ: Hà Đông, Hà Nội (hoặc tên dự án/khu đô thị)"
  );
  const serviceTypeMeta = getFieldMeta(
    "serviceType",
    "Hạng mục cửa nhôm kính quan tâm",
    "Chọn hạng mục nhôm kính"
  );
  const noteMeta = getFieldMeta(
    "note",
    "Kích thước dự kiến hoặc ghi chú nhu cầu",
    "Ví dụ: Cần làm 1 bộ cửa 4 cánh mặt tiền rộng 3.2m cao 2.8m, 4 bộ cửa phòng ngủ và vách kính phòng tắm..."
  );

  return (
    <section id="contact" className="scroll-mt-20 py-16 lg:py-24 bg-white border-b border-brand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16 reveal-on-scroll">
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-900 tracking-tight leading-tight"
            style={{ lineHeight: "1.4" }}
          >
            {content.title}
          </h2>
          <p className="mt-4 text-base text-brand-600 leading-relaxed">
            {content.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Contact Info & Workshop */}
          <div className="lg:col-span-5 space-y-6 reveal-on-scroll delay-100">
            <div className="bg-brand-900 text-white rounded-lg p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-xl font-semibold mb-4 text-white">
                {content.infoTitle}
              </h3>
              <p className="text-sm text-brand-300 mb-6 leading-relaxed">
                {content.infoDesc}
              </p>

              <div className="space-y-4 text-sm">
                {content.addressWorkshop && (
                  <div className="flex items-start gap-3.5 p-2 rounded-lg hover:bg-brand-800/50 transition-colors">
                    <div
                      className="w-8 h-8 rounded bg-brand-800 text-accent-400 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">
                        {content.workshopLabel}
                      </span>
                      <strong className="text-white font-medium">{content.addressWorkshop}</strong>
                    </div>
                  </div>
                )}

                {content.addressShowroom && (
                  <div className="flex items-start gap-3.5 p-2 rounded-lg hover:bg-brand-800/50 transition-colors">
                    <div
                      className="w-8 h-8 rounded bg-brand-800 text-accent-400 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">
                        {content.showroomLabel}
                      </span>
                      <strong className="text-white font-medium">{content.addressShowroom}</strong>
                    </div>
                  </div>
                )}

                {content.hotline && (
                  <div className="flex items-start gap-3.5 p-2 rounded-lg hover:bg-brand-800/50 transition-colors">
                    <div
                      className="w-8 h-8 rounded bg-brand-800 text-accent-400 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">
                        {content.hotlineLabel}
                      </span>
                      <a
                        href={`tel:${content.hotline.replace(/\./g, "")}`}
                        className="text-accent-400 font-bold hover:underline"
                      >
                        {content.hotline}
                      </a>
                    </div>
                  </div>
                )}

                {content.email && (
                  <div className="flex items-start gap-3.5 p-2 rounded-lg hover:bg-brand-800/50 transition-colors">
                    <div
                      className="w-8 h-8 rounded bg-brand-800 text-accent-400 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">
                        {content.emailLabel}
                      </span>
                      <a
                        href={`mailto:${content.email}`}
                        className="text-brand-200 font-medium hover:text-white"
                      >
                        {content.email}
                      </a>
                    </div>
                  </div>
                )}

                {content.workHours && (
                  <div className="flex items-start gap-3.5 p-2 rounded-lg hover:bg-brand-800/50 transition-colors">
                    <div
                      className="w-8 h-8 rounded bg-brand-800 text-accent-400 flex items-center justify-center shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">
                        {content.workHoursLabel}
                      </span>
                      <span className="text-brand-200 font-medium">{content.workHours}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Service guarantee highlight */}
              {content.guaranteeText && (
                <div className="mt-8 pt-6 border-t border-brand-800 flex items-center gap-3">
                  <ShieldCheck className="w-7 h-7 text-accent-400 shrink-0" aria-hidden="true" />
                  <p className="text-xs text-brand-300 leading-normal">
                    {content.guaranteeText}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact & Quote Form */}
          <div className="lg:col-span-7 reveal-on-scroll delay-200">
            <div className="bg-white rounded-lg border border-brand-200 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-xl font-semibold text-brand-900 mb-2">
                {content.formTitle}
              </h3>
              <p className="text-xs sm:text-sm text-brand-600 mb-6">
                {content.formSubtitle}
              </p>

              {status.success && !status.isMock && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-6 p-4 rounded-lg bg-brand-900 text-white border border-brand-700 flex items-start gap-3 animate-fade-in-up"
                >
                  <div
                    className="w-6 h-6 rounded-full bg-accent-500 text-brand-950 flex items-center justify-center shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    <CheckIcon />
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-accent-400">
                      {content.successTitle}
                    </strong>
                    <span className="text-xs text-brand-200">
                      {content.successMessage}
                    </span>
                  </div>
                </div>
              )}

              {status.success && status.isMock && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-6 p-4 rounded-lg bg-accent-50 text-brand-900 border border-accent-300 flex items-start gap-3 animate-fade-in-up"
                >
                  <Info className="w-5 h-5 text-accent-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="block text-sm font-bold text-brand-900">
                      {content.mockTitle}
                    </strong>
                    <span className="text-xs text-brand-700">
                      {content.mockNotice}
                    </span>
                  </div>
                </div>
              )}

              {status.error && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-3 animate-fade-in"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs">{status.error}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* 2 Cột: Họ Tên & Số Điện Thoại */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-fullName" className="block text-xs font-medium text-brand-800 mb-1">
                      {fullNameMeta.label} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-fullName"
                      type="text"
                      name="fullName"
                      autoComplete="name"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder={fullNameMeta.placeholder}
                      className={`w-full px-3.5 py-2.5 text-sm rounded border transition-all duration-200 ${
                        errors.fullName
                          ? "border-red-500 bg-red-50/20"
                          : "border-brand-300 focus:border-accent-600 focus:ring-2 focus:ring-white"
                      } outline-none`}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-600 animate-fade-in" role="alert">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-medium text-brand-800 mb-1">
                      {phoneMeta.label} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={phoneMeta.placeholder}
                      className={`w-full px-3.5 py-2.5 text-sm rounded border transition-all duration-200 ${
                        errors.phone
                          ? "border-red-500 bg-red-50/20"
                          : "border-brand-300 focus:border-accent-600 focus:ring-2 focus:ring-white"
                      } outline-none`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600 animate-fade-in" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Địa chỉ công trình */}
                <div>
                  <label htmlFor="contact-address" className="block text-xs font-medium text-brand-800 mb-1">
                    {addressMeta.label} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-address"
                    type="text"
                    name="address"
                    autoComplete="street-address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder={addressMeta.placeholder}
                    className={`w-full px-3.5 py-2.5 text-sm rounded border transition-all duration-200 ${
                      errors.address
                        ? "border-red-500 bg-red-50/20"
                        : "border-brand-300 focus:border-accent-600 focus:ring-2 focus:ring-white"
                    } outline-none`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-600 animate-fade-in" role="alert">
                      {errors.address}
                    </p>
                  )}
                </div>

                {/* Hạng mục quan tâm */}
                <div>
                  <label htmlFor="contact-serviceType" className="block text-xs font-medium text-brand-800 mb-1">
                    {serviceTypeMeta.label}
                  </label>
                  <select
                    id="contact-serviceType"
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 text-sm rounded border border-brand-300 bg-white focus:border-accent-600 focus:ring-2 focus:ring-white outline-none font-medium transition-all duration-200"
                  >
                    {content.serviceOptions.map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Email (hiển thị nếu cấu hình trong contact_form_fields) */}
                {hasEmailField && (
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-brand-800 mb-1">
                      {emailMeta.label}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={emailMeta.placeholder}
                      className={`w-full px-3.5 py-2.5 text-sm rounded border transition-all duration-200 ${
                        errors.email
                          ? "border-red-500 bg-red-50/20"
                          : "border-brand-300 focus:border-accent-600 focus:ring-2 focus:ring-white"
                      } outline-none`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600 animate-fade-in" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                )}

                {/* Ghi chú chi tiết */}
                <div>
                  <label htmlFor="contact-note" className="block text-xs font-medium text-brand-800 mb-1">
                    {noteMeta.label}
                  </label>
                  <textarea
                    id="contact-note"
                    name="note"
                    rows={3}
                    value={formData.note}
                    onChange={handleChange}
                    placeholder={noteMeta.placeholder}
                    className={`w-full px-3.5 py-2.5 text-sm rounded border transition-all duration-200 ${
                      errors.note
                        ? "border-red-500 bg-red-50/20"
                        : "border-brand-300 focus:border-accent-600 focus:ring-2 focus:ring-white"
                    } outline-none`}
                  />
                  {errors.note && (
                    <p className="mt-1 text-xs text-red-600 animate-fade-in" role="alert">
                      {errors.note}
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={status.submitting}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded bg-accent-500 hover:bg-accent-400 text-brand-950 font-bold text-sm sm:text-base tracking-wide transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.01] active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-accent-500 ${
                      status.submitting ? "opacity-75 cursor-not-allowed" : ""
                    }`}
                  >
                    <Send className={`w-4 h-4 transition-transform duration-200 ${status.submitting ? "animate-spin" : "group-hover:translate-x-1"}`} aria-hidden="true" />
                    <span>
                      {status.submitting ? content.submittingText : content.submitText}
                    </span>
                  </button>
                  {content.privacyNote && (
                    <p className="mt-2 text-center text-[11px] text-brand-500">
                      {content.privacyNote}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
