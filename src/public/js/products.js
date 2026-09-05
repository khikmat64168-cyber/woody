console.log('Products frontend javascript file');

/**
 * productVolume kiritilganda productVolumeSize AVTOMAT hisoblanadi.
 * Chegaralar schema pre-save hook bilan AYNAN bir xil:
 *   v < 1    -> SMALL
 *   1..2.5   -> AVERAGE
 *   > 2.5    -> BIG
 * (Haqiqiy qiymatni baza hook qayta hisoblaydi; bu — jonli preview.)
 *
 * MUHIM: bu blok ATAYIN jQuery'siz (sof JS) yozilgan. Ilgari u
 * $(function(){...}) ichida edi va jQuery CDN yuklanmasa jimgina
 * ishlamay qolar edi. addEventListener CDN holatidan qat'i nazar ishlaydi.
 */
document.addEventListener('DOMContentLoaded', function () {
  const volInput = document.querySelector('.product-volume');
  const sizeInput = document.querySelector('.product-volume-size');
  if (volInput && sizeInput) {
    volInput.addEventListener('input', function () {
      const v = parseFloat(this.value) || 0;
      let size = 'SMALL';
      if (v >= 1 && v <= 2.5) size = 'AVERAGE';
      else if (v > 2.5) size = 'BIG';
      sizeInput.value = size;
    });
  }
});

$(function () {
  /**
   * ─── KOD TAHLILI ──────────────────────────────────────────────────
   * "New Product" tugmasi (#process-btn) bosilganda forma
   * (.dish-container) slideToggle bilan ochiladi va tugmaning o'zi
   * yashiriladi (display:none). "Cancel" (#cancel-btn) bosilganda forma
   * yopiladi va "New Product" tugmasi qaytadi (display:flex).
   * MUHIM: har bir .on(...) o'z });  bilan yopiladi, eng oxirgi });
   * esa $(function(){ ... }) blokini yopadi — bittasi yetishmasa,
   * butun fayl sintaksis xatosiga uchrab ishlamay qoladi.
   * ──────────────────────────────────────────────────────────────────
   */
  $('#process-btn').on('click', () => {
    $('.dish-container').slideToggle(500);
    $('#process-btn').css('display', 'none');
  });

  $('#cancel-btn').on('click', () => {
    $('.dish-container').slideToggle(100);
    $('#process-btn').css('display', 'flex');
  });

  $('.new-product-status').on('change', async function (e) {
    const id = e.target.id;
    const productStatus = $(`#$ {id}.new-product-status`).val();

    try {
      const response = await axios.post(`/admin/product/$(id)`, {
        productStatus: productStatus,
      });
      console.log('response:', response);
      const result = response.data;
      if (result.data) {
        $('.new-product-status').blur();
      } else alert('Product update failed');
    } catch (err) {
      console.log(err);
      alert('Product updates failed');
    }
  });
});

function validateForm() {
  const productName = $('.producct-name').val();
  const productPrice = $('.product-price').val();
  const productLeftCount = $('.product-left-count').val();
  const productCollection = $('.product-collection').val();
  const productDesc = $('.product-desc').val();
  const productStatus = $('.producct-status').val();

  if (
    productName === '' ||
    productPrice === '' ||
    productLeftCount === '' ||
    productCollection === '' ||
    productDesc === '' ||
    productStatus === ''
  ) {
    alert(' Please , insert all details!');
    return false;
  } else return true;
}

/**
 * ─── KOD TAHLILI ──────────────────────────────────────────────────
 * previewFilehandler — EJS dagi <input type="file"> ning onchange
 * hodisasidan chaqiriladi. Funksiya nomi EJS dagi onchange bilan
 * AYNAN bir xil (kichik h) bo'lishi shart, aks holda topilmaydi.
 * input.files[0] — tanlangan faylni oladi. Fayl turi jpg/jpeg/png
 * ekanligi validImageType orqali tekshiriladi. FileReader faylni
 * base64 ko'rinishida o'qib, reader.onload ichida
 * #image-section-${order} img elementining src atributiga qo'yadi —
 * natijada rasm serverga yubormasdan, faqat brauzerda darhol
 * ko'rinadi (frontend preview).
 * ──────────────────────────────────────────────────────────────────
 */
function previewFilehandler(input, order) {
  const file = input.files[0];
  if (!file) return;

  const fileType = file['type'];
  const validImageType = ['image/jpg', 'image/jpeg', 'image/png'];

  if (!validImageType.includes(fileType)) {
    alert('Please , insert only jpeg , jpng ,png  ');
  } else {
    const reader = new FileReader();
    reader.onload = function () {
      $(`#image-section-${order}`).attr('src', reader.result);
    };
    reader.readAsDataURL(file);
  }
}
