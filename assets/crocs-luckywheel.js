/**
 * Crocs lucky wheel
 * Author: Meowcart Ecommerce
 */
if (!customElements.get('crocs-luckywheel')) {
  customElements.define(
    'crocs-luckywheel',
    class CrocsLuckyWheel extends HTMLElement {
      constructor() {
        super();

        // declare variables
        this.form = this.querySelector('form[action="/crocs/luckywheel"]');
        this.result = this.querySelector('.crocs__lw-result');
        this.button = this.form.querySelector('[type="submit"]');
        this.API_URL =
          'https://script.google.com/macros/s/AKfycbzTn40qvB-JUKOZXYvLp-lwdTADg81rJBjLdhXyQmBU4mr2avSqMhxkKcD71swylI0-qw/exec';
        this.wheel = this.querySelector('.crocs__wheel-main');
        this.privacypolicy = this.querySelector('.crocs__lw-checkbox');

        // set event for variables
        this.form?.addEventListener('submit', this.handleSubmitForm.bind(this));

        // change button status & text
        this.editButton(false, 'BẮT ĐẦU QUAY');

        this.privacypolicy?.addEventListener('click', function () {
          this.classList.toggle('accept');
        });
      }
      async handleSubmitForm(e) {
        // stop page loading
        e.preventDefault();

        if (!this.privacypolicy.classList.contains('accept')) {
          this.editButton(false, 'BẮT ĐẦU QUAY');
          return this.notify(
            'error',
            'Để bắt đầu quay thưởng, vui lòng đồng ý với điều khoản của chương trình.'
          );
        }

        // change button status & text
        this.editButton(true, 'ĐANG XỬ LÝ');

        // declare variables
        this.formData = {
          name: this.form.querySelector('[name="crocs[name]"]').value,
          number: this.form.querySelector('[name="crocs[number]"]').value,
          email: this.form.querySelector('[name="crocs[email]"]').value,
          store: this.form.querySelector('[name="crocs[store]"]').value,
        };

        /**
         * Validate field (( name, email, phone ))
         */

        if (this.formData.store === '') {
          this.editButton(false, 'BẮT ĐẦU QUAY');
          return this.notify('error', 'Vui lòng chọn cửa hàng mua sắm.');
        }

        if (!this.validateField('name', this.formData.name)) {
          this.editButton(false, 'BẮT ĐẦU QUAY');
          return this.notify('error', 'Tên không hợp lệ.');
        }

        if (!this.validateField('email', this.formData.email)) {
          this.editButton(false, 'BẮT ĐẦU QUAY');
          return this.notify('error', 'Địa chỉ email không hợp lệ.');
        }

        if (!this.validateField('phone', this.formData.number)) {
          this.editButton(false, 'BẮT ĐẦU QUAY');
          return this.notify('error', 'Số điện thoại không hợp lệ.');
        }

        // Jquery Ajax
        const get_request = await $.ajax({
          url: this.API_URL,
          method: 'GET',
          data: this.formData,
          success: (res) => {
            return res;
          },
        });

        if (get_request) {
          const array = get_request.split('|');
          if (array[0] !== 'success') {
            this.editButton(false, 'BẮT ĐẦU QUAY');
            return this.notify('error', array[0]);
          } else {
            this.notify('success', 'Đang tiến hành quay thưởng.');
            const item = array[2].split(',');
            const value = item[2];
            const code = item[0];

            this.wheel.classList.add('active');
            return setTimeout(
              this.playWheel.bind(this, array[1], value, code),
              3000
            );
          }
        }

        this.notify('clear', '');
      }
      playWheel(deg, gift, code) {
        this.wheel.classList.remove('active');
        let spinWheel = new TimelineMax();

        spinWheel
          .to(this.wheel, 10, {
            rotation: parseFloat(deg),
            transformOrigin: '50% 50%',
            ease: Power4.easeOut,
            onUpdate: function () {},
          })
          .add('end');
        spinWheel.timeScale(1).seek(0);

        setTimeout(function () {
          document.querySelector('.crocs__lw-left').innerHTML = `
          <div class="crocs__lw-subtitle">CHÚNG MỪNG BẠN ĐÃ NHẬN ĐƯỢC PHẦN THƯỞNG <span style="color: rgb(255, 213, 26);">${Intl.NumberFormat(
            'vi-VN',
            { style: 'currency', currency: 'VND' }
          ).format(gift * 1000)}</span></div>
          <div>Mã voucher của bạn là: <span style="background: rgb(255, 213, 26); padding: 8px;; display: inline-block; color: #000; font-weight: 700;">${code}</span> </div>
          `;
        }, 6000);
      }
      validateField(type, value) {
        if (type === 'email') {
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(value);
        }
        if (type === 'name') {
          if (value === '') return false;
          return true;
        }
        if (type === 'phone') {
          if (value === '') return false;
          return /(((\+|)84)|0)(3|5|7|8|9)+([0-9]{8})\b/.test(value);
        }
        return false;
      }
      notify(status, message) {
        if (status === 'error') {
          this.result.innerHTML = `
            <span style="color: #ff948c;">${message}</span>
          `;
        }

        if (status === 'success') {
          this.result.innerHTML = `
            <span style="color: green;">${message}</span>
          `;
        }

        if (status === 'clear') {
          this.result.innerHTML = ``;
        }
      }
      editButton(disabled, text) {
        if (this.button) {
          this.button.innerHTML = text;
          if (!disabled) {
            this.button.removeAttribute('disabled');
          } else {
            this.button.setAttribute('disabled', '');
          }
        }
      }
      logger(message = '') {
        const time = new Date().toLocaleString('vi-VN').replaceAll(',', '');
        console.log('%cMEOWCART ECOMMERCE', 'color: #ccc');
        console.log(time);
        console.log(`=================`);
        console.log(message);
        console.log(`=================`);
      }
    }
  );
}
