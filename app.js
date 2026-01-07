document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#todo-form');
    const input = document.querySelector('.input');
    const list = document.querySelector('.output');
    const empty = document.querySelector('.empty');

    let todos = JSON.parse(localStorage.getItem('todos') || '[]');

    function save() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function render() {
        list.innerHTML = '';
        if (todos.length === 0) {
            empty.style.display = 'block';
            return;
        }
        empty.style.display = 'none';

        todos.forEach((todo) => {
            const li = document.createElement('li');
            li.dataset.id = todo.id;

            const text = document.createElement('span');
            text.className = 'text';
            text.textContent = todo.text;

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'edit';
            editBtn.textContent = 'Edit';

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'delete';
            delBtn.textContent = 'Delete';

            li.appendChild(text);
            li.appendChild(editBtn);
            li.appendChild(delBtn);
            list.appendChild(li);
        });
    }

    function addTodo(e) {
        e.preventDefault();
        const value = input.value.trim();
        if (!value) return;
        const id = Date.now().toString();
        todos.push({ id, text: value });
        save();
        render();
        // animate the newly added item
        const newLi = list.querySelector(`li[data-id="${id}"]`);
        if (newLi) {
            newLi.classList.add('added');
            setTimeout(() => newLi.classList.remove('added'), 300);
        }
        input.value = '';
        input.focus();
    }

    form.addEventListener('submit', addTodo);

    list.addEventListener('click', (e) => {
        const target = e.target;
        const li = target.closest('li');
        if (!li) return;
        const id = li.dataset.id;

        if (target.classList.contains('delete')) {
            // animate removal, then update storage and re-render
            li.classList.add('removing');
            const onEnd = (ev) => {
                if (ev.propertyName !== 'opacity') return;
                li.removeEventListener('transitionend', onEnd);
                todos = todos.filter((t) => t.id !== id);
                save();
                render();
            };
            li.addEventListener('transitionend', onEnd);
            // fallback: if transitionend doesn't fire, remove after timeout
            setTimeout(() => {
                if (document.contains(li)) {
                    li.removeEventListener('transitionend', onEnd);
                    todos = todos.filter((t) => t.id !== id);
                    save();
                    render();
                }
            }, 400);
            return;
        }

        if (target.classList.contains('edit')) {
            const todo = todos.find((t) => t.id === id);
            const span = li.querySelector('.text');
            if (target.textContent === 'Edit') {
                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.value = todo.text;
                inputEdit.className = 'edit-input';
                li.insertBefore(inputEdit, span);
                li.removeChild(span);
                target.textContent = 'Save';
                inputEdit.focus();

                inputEdit.addEventListener('keydown', (ev) => {
                    if (ev.key === 'Enter') target.click();
                    if (ev.key === 'Escape') render();
                });
            } else {
                const inputEdit = li.querySelector('.edit-input');
                const newText = (inputEdit.value || '').trim() || 'Untitled';
                todo.text = newText;
                save();
                // show brief saved animation on that item
                li.classList.add('saved');
                setTimeout(() => li.classList.remove('saved'), 380);
                render();
            }
        }
    });

    render();
});
