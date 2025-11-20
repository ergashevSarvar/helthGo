const FALLBACK_AVATARS = [
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
];

const DEFAULT_ROLE_UZ = '???????';
const DEFAULT_ROLE_RU = 'Врач';

const getFallbackAvatar = (index = 0) => FALLBACK_AVATARS[index % FALLBACK_AVATARS.length];

export const extractSpecialityNames = (description = '') => {
    if (!description.includes('||SPECIALITY:')) {
        return { uz: description?.trim() || '', ru: description?.trim() || '', summary: description?.trim() || '' };
    }

    const [summaryPart, specialityPart] = description.split('||SPECIALITY:');
    const [nameUz = '', nameRu = ''] = specialityPart.split('|');
    return {
        uz: nameUz.trim(),
        ru: nameRu.trim(),
        summary: summaryPart?.trim() || '',
    };
};

const buildFullName = (doctor) => {
    const parts = [doctor?.firstname, doctor?.middlename, doctor?.lastname]
        .map((value) => value?.trim())
        .filter(Boolean);
    if (parts.length) {
        return parts.join(' ');
    }
    return doctor?.login || '???????';
};

const formatRating = (doctor) => {
    if (doctor?.rating) {
        const ratingValue = Number(doctor.rating);
        if (!Number.isNaN(ratingValue)) {
            return ratingValue.toFixed(1);
        }
    }
    if (doctor?.experience) {
        const expValue = Number(doctor.experience);
        if (!Number.isNaN(expValue)) {
            const normalized = Math.min(5, Math.max(4, 4 + expValue / 10));
            return normalized.toFixed(1);
        }
    }
    return '4.9';
};

const formatWorkingTime = (doctor) => {
    if (doctor?.workingHours) {
        return doctor.workingHours;
    }
    if (doctor?.schedule) {
        return doctor.schedule;
    }
    return '10:30 AM-3:30 PM';
};

const buildBookingCode = (doctor) => {
    if (doctor?.bookingCode) {
        return doctor.bookingCode;
    }
    const base = doctor?.login || doctor?.id || 'BRON';
    return base.toString().replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8);
};

export const normalizeDoctor = (doctor, lang = 'uz', index = 0) => {
    if (!doctor) return null;
    const speciality = extractSpecialityNames(doctor.description || '');
    const specialization =
        lang === 'ru'
            ? speciality.ru || speciality.summary || speciality.uz || DEFAULT_ROLE_RU
            : speciality.uz || speciality.summary || speciality.ru || DEFAULT_ROLE_UZ;

    return {
        id: doctor.id,
        name: buildFullName(doctor),
        specialization,
        specialityNames: speciality,
        specialityId: doctor?.speciality ? String(doctor.speciality).trim() : '',
        bookingCode: buildBookingCode(doctor),
        rating: formatRating(doctor),
        time: formatWorkingTime(doctor),
        avatar:
            doctor?.photo && doctor.photo.length > 10
                ? doctor.photo
                : getFallbackAvatar(index),
        description: speciality.summary || '',
        raw: doctor,
    };
};

export const normalizeDoctorList = (doctors = [], lang = 'uz') =>
    doctors
        .map((doctor, index) => normalizeDoctor(doctor, lang, index))
        .filter(Boolean);
